import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../../app/theme/tokens.dart';

/// Dashboard: resumen del día en tarjetas MetricCard.
/// En la app completa los datos vienen del provider de dashboard
/// (GraphQL `dashboard` query o agregado local de Drift si está offline).
class DashboardScreen extends StatelessWidget {
  const DashboardScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;

    return Scaffold(
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.all(ForgeTokens.s16),
          children: [
            Text('Hola, Carlos 👋', style: Theme.of(context).textTheme.headlineSmall),
            Text('Martes, 8 de julio',
                style: Theme.of(context)
                    .textTheme
                    .bodyMedium
                    ?.copyWith(color: scheme.onSurfaceVariant)),
            const SizedBox(height: ForgeTokens.s16),

            // Próximo entrenamiento — CTA principal del día.
            Card(
              child: Padding(
                padding: const EdgeInsets.all(ForgeTokens.s16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('PRÓXIMO ENTRENO', style: Theme.of(context).textTheme.labelSmall),
                    const SizedBox(height: ForgeTokens.s4),
                    Text('Pull Day · 6 ejercicios · ~55 min',
                        style: Theme.of(context).textTheme.titleMedium),
                    const SizedBox(height: ForgeTokens.s12),
                    FilledButton.icon(
                      onPressed: () => context.push('/workout/active'),
                      icon: const Icon(Icons.play_arrow_rounded),
                      label: const Text('Empezar'),
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: ForgeTokens.s12),

            GridView.count(
              crossAxisCount: 2,
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              mainAxisSpacing: ForgeTokens.s12,
              crossAxisSpacing: ForgeTokens.s12,
              childAspectRatio: 1.6,
              children: const [
                _MetricCard(label: 'RACHA', value: '12 días', icon: '🔥'),
                _MetricCard(label: 'ESTA SEMANA', value: '3h 20m', icon: '⏱'),
                _MetricCard(label: 'PESO', value: '78,2 kg', icon: '⚖️', delta: '−0,3 sem'),
                _MetricCard(label: 'VOLUMEN', value: '24.150 kg', icon: '🏋️', delta: '+8%'),
              ],
            ),
            const SizedBox(height: ForgeTokens.s12),

            const _MetricCard(
              label: 'NUTRICIÓN HOY',
              value: '1.840 / 2.600 kcal',
              icon: '🍗',
              delta: 'P 120g · C 180g · G 60g',
            ),
            const SizedBox(height: ForgeTokens.s16),

            Text('Objetivos', style: Theme.of(context).textTheme.titleMedium),
            const SizedBox(height: ForgeTokens.s8),
            const _GoalRow(title: 'Press banca 100 kg', progress: 0.92),
            const _GoalRow(title: 'Peso corporal 76 kg', progress: 0.54),
          ],
        ),
      ),
    );
  }
}

class _MetricCard extends StatelessWidget {
  const _MetricCard({required this.label, required this.value, required this.icon, this.delta});

  final String label;
  final String value;
  final String icon;
  final String? delta;

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(ForgeTokens.s12),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Text('$icon  $label', style: Theme.of(context).textTheme.labelSmall),
            const SizedBox(height: ForgeTokens.s4),
            Text(value,
                style: Theme.of(context).textTheme.titleMedium?.copyWith(
                      fontFeatures: const [FontFeature.tabularFigures()],
                    )),
            if (delta != null)
              Text(delta!,
                  style: Theme.of(context)
                      .textTheme
                      .bodySmall
                      ?.copyWith(color: scheme.onSurfaceVariant)),
          ],
        ),
      ),
    );
  }
}

class _GoalRow extends StatelessWidget {
  const _GoalRow({required this.title, required this.progress});

  final String title;
  final double progress;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: ForgeTokens.s12),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(title, style: Theme.of(context).textTheme.bodyMedium),
              Text('${(progress * 100).round()}%',
                  style: Theme.of(context).textTheme.labelSmall),
            ],
          ),
          const SizedBox(height: ForgeTokens.s4),
          ClipRRect(
            borderRadius: BorderRadius.circular(4),
            child: LinearProgressIndicator(value: progress, minHeight: 6),
          ),
        ],
      ),
    );
  }
}
