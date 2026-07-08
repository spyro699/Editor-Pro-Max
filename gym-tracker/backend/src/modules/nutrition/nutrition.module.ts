import { Body, Controller, Get, Injectable, Module, NotFoundException, Param, Post, Query, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { randomUUID } from 'crypto';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class NutritionService {
  constructor(private readonly prisma: PrismaService) {}

  /** Busca por barcode: primero BD local (caché de Open Food Facts), luego OFF. */
  async byBarcode(ean: string) {
    const local = await this.prisma.foodItem.findUnique({ where: { barcode: ean } });
    if (local) return local;

    const res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${ean}.json`);
    if (!res.ok) throw new NotFoundException('Alimento no encontrado');
    const body = (await res.json()) as { status: number; product?: Record<string, any> };
    if (body.status !== 1 || !body.product) throw new NotFoundException('Alimento no encontrado');

    const n = body.product.nutriments ?? {};
    return this.prisma.foodItem.create({
      data: {
        barcode: ean,
        name: body.product.product_name ?? 'Desconocido',
        brand: body.product.brands,
        kcal: n['energy-kcal_100g'] ?? 0,
        proteinG: n.proteins_100g ?? 0,
        carbsG: n.carbohydrates_100g ?? 0,
        fatG: n.fat_100g ?? 0,
        source: 'off',
      },
    });
  }

  /** Registra una comida con macros DENORMALIZADAS (el histórico no cambia si el alimento se edita después). */
  async logMeal(userId: string, dto: {
    id?: string; foodItemId?: string; date: string; mealType: string;
    description?: string; grams: number;
  }) {
    let macros = { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 };
    if (dto.foodItemId) {
      const food = await this.prisma.foodItem.findUniqueOrThrow({ where: { id: dto.foodItemId } });
      const f = dto.grams / 100;
      macros = {
        kcal: Number(food.kcal) * f,
        proteinG: Number(food.proteinG) * f,
        carbsG: Number(food.carbsG) * f,
        fatG: Number(food.fatG) * f,
      };
    }
    return this.prisma.mealLog.create({
      data: {
        id: dto.id ?? randomUUID(),
        userId,
        foodItemId: dto.foodItemId,
        date: new Date(dto.date),
        mealType: dto.mealType as never,
        description: dto.description,
        grams: dto.grams,
        ...macros,
      },
    });
  }

  async day(userId: string, date: string) {
    const d = new Date(date);
    const [meals, water] = await Promise.all([
      this.prisma.mealLog.findMany({ where: { userId, date: d, deletedAt: null }, include: { foodItem: true } }),
      this.prisma.waterLog.aggregate({ where: { userId, date: d, deletedAt: null }, _sum: { ml: true } }),
    ]);
    const totals = meals.reduce(
      (acc, m) => ({
        kcal: acc.kcal + Number(m.kcal),
        proteinG: acc.proteinG + Number(m.proteinG),
        carbsG: acc.carbsG + Number(m.carbsG),
        fatG: acc.fatG + Number(m.fatG),
      }),
      { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 },
    );
    return { date, totals: { ...totals, waterMl: water._sum.ml ?? 0 }, meals };
  }

  logWater(userId: string, dto: { id?: string; date: string; ml: number }) {
    return this.prisma.waterLog.create({
      data: { id: dto.id ?? randomUUID(), userId, date: new Date(dto.date), ml: dto.ml },
    });
  }
}

@ApiTags('nutrition')
@ApiBearerAuth()
@Controller()
export class NutritionController {
  constructor(private readonly nutrition: NutritionService) {}

  @Get('foods/barcode/:ean')
  byBarcode(@Param('ean') ean: string) {
    return this.nutrition.byBarcode(ean);
  }

  @Get('meals')
  day(@Req() req: { user: { id: string } }, @Query('date') date: string) {
    return this.nutrition.day(req.user.id, date);
  }

  @Post('meals')
  logMeal(@Req() req: { user: { id: string } }, @Body() dto: never) {
    return this.nutrition.logMeal(req.user.id, dto);
  }

  @Post('water')
  logWater(@Req() req: { user: { id: string } }, @Body() dto: never) {
    return this.nutrition.logWater(req.user.id, dto);
  }
}

@Module({ controllers: [NutritionController], providers: [NutritionService] })
export class NutritionModule {}
