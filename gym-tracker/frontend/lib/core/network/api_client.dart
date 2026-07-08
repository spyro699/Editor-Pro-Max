import 'package:dio/dio.dart';

/// Cliente HTTP con refresh automático de tokens.
/// Un 401 dispara UNA rotación de refresh token y reintenta la petición;
/// si el refresh también falla, se propaga (la app vuelve a login).
Dio createApiClient({
  required String baseUrl,
  required TokenStorage tokens,
}) {
  final dio = Dio(BaseOptions(
    baseUrl: baseUrl,
    connectTimeout: const Duration(seconds: 10),
    receiveTimeout: const Duration(seconds: 30),
  ));

  dio.interceptors.add(InterceptorsWrapper(
    onRequest: (options, handler) async {
      final access = await tokens.accessToken();
      if (access != null) options.headers['Authorization'] = 'Bearer $access';
      handler.next(options);
    },
    onError: (error, handler) async {
      final isAuthError = error.response?.statusCode == 401;
      final alreadyRetried = error.requestOptions.extra['retried'] == true;
      if (!isAuthError || alreadyRetried) return handler.next(error);

      try {
        final refresh = await tokens.refreshToken();
        if (refresh == null) return handler.next(error);

        final res = await Dio(BaseOptions(baseUrl: baseUrl))
            .post('/auth/refresh', data: {'refreshToken': refresh});
        final data = res.data['data'] as Map<String, dynamic>;
        await tokens.save(
          access: data['accessToken'] as String,
          refresh: data['refreshToken'] as String,
        );

        final retry = error.requestOptions..extra['retried'] = true;
        retry.headers['Authorization'] = 'Bearer ${data['accessToken']}';
        handler.resolve(await dio.fetch(retry));
      } catch (_) {
        await tokens.clear();
        handler.next(error);
      }
    },
  ));

  return dio;
}

abstract interface class TokenStorage {
  Future<String?> accessToken();
  Future<String?> refreshToken();
  Future<void> save({required String access, required String refresh});
  Future<void> clear();
}
