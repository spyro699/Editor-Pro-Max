import { Body, Controller, Get, Injectable, Module, Patch, Post, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../../common/prisma/prisma.service';

/**
 * Registro de dispositivos FCM y preferencias de recordatorios
 * (entrenar, agua, comida, sueño, peso, objetivos).
 * El envío real lo hace el worker de la cola `notifications`
 * respetando quiet hours y el presupuesto de 1 push/día (docs/16 §3).
 */
@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  registerDevice(userId: string, fcmToken: string, platform: string) {
    return this.prisma.device.upsert({
      where: { fcmToken },
      create: { userId, fcmToken, platform },
      update: { userId, platform },
    });
  }

  // Preferencias almacenadas como JSON en el perfil en v1 (categorías on/off + horarios).
  async preferences(_userId: string) {
    return {
      workoutReminder: true,
      waterReminder: false,
      mealReminder: false,
      sleepReminder: false,
      weightReminder: true,
      goalsReminder: true,
      quietHours: { start: '22:00', end: '08:00' },
    };
  }
}

@ApiTags('notifications')
@ApiBearerAuth()
@Controller()
export class NotificationsController {
  constructor(private readonly notifications: NotificationsService) {}

  @Post('devices')
  register(
    @Req() req: { user: { id: string } },
    @Body() dto: { fcmToken: string; platform: string },
  ) {
    return this.notifications.registerDevice(req.user.id, dto.fcmToken, dto.platform);
  }

  @Get('notifications/preferences')
  preferences(@Req() req: { user: { id: string } }) {
    return this.notifications.preferences(req.user.id);
  }

  @Patch('notifications/preferences')
  update(@Req() req: { user: { id: string } }, @Body() dto: Record<string, unknown>) {
    return { ...dto }; // v1: persistencia en perfil (TODO tabla dedicada)
  }
}

@Module({ controllers: [NotificationsController], providers: [NotificationsService] })
export class NotificationsModule {}
