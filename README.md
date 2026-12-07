# Görev Defteri API'si ve Token (BTÖ-303 Ara Uygulama 7)

Üyeliksiz, tek sayfalık Görev Defteri uygulaması; `Bearer` token korumalı standart REST API, dahili API Test Konsolu ve sunucu taraflı döviz kuru entegrasyonu içerir.

## 1. Supabase Kurulumu

1. Supabase Dashboard üzerinden yeni bir proje oluşturun (veya mevcut projenizi kullanın).
2. **SQL Editor** ekranında [`supabase/schema.sql`](supabase/schema.sql) dosyasının içeriğini yapıştırıp çalıştırın.
   - `tasks` ve `app_meta` tablolarını oluşturur ve 3 hazır görevi (`Ödevi bitir`, `Kütüphaneden kitap al`, `Sunumu hazırla`) ekler.

## 2. Ortam Değişkenleri (`.env.local` ve Vercel)

`.env.example` dosyasını referans alarak `.env.local` dosyasını doldurun ve aynı değişkenleri Vercel **Project Settings -> Environment Variables** alanına ekleyin:

- `API_KEY`: `tk_` ile başlayan, en az 24 karakterlik rastgele test anahtarı
- `SUPABASE_URL`: Supabase Proje URL'si (`Settings -> API -> Project URL`)
- `SUPABASE_SERVICE_ROLE_KEY`: Supabase `service_role` anahtarı (veya `SUPABASE_ANON_KEY`)

## 3. Yerel Çalıştırma

```bash
npm install
npm run dev
```

Tarayıcıda `http://localhost:3000` adresini açın.

## 4. Standart API Sözleşmesi

Tüm API yanıtları `Access-Control-Allow-Origin: *` ve standart CORS başlıklarını içerir (`OPTIONS` istekleri anahtarsız `204` döner).

| Yöntem ve Adres | Anahtar | Başarılı Yanıt |
| --- | --- | --- |
| `GET /api/ping` | Hayır | `200 {"ok": true}` |
| `GET /api/tasks` | `Authorization: Bearer <API_KEY>` | `200 [...]` |
| `GET /api/tasks/:id` | `Authorization: Bearer <API_KEY>` | `200 {...}` / `404` |
| `POST /api/tasks` | `Authorization: Bearer <API_KEY>` | `201 {...}` / `400` |
| `PUT /api/tasks/:id` | `Authorization: Bearer <API_KEY>` | `200 {...}` / `400` / `404` |
| `DELETE /api/tasks/:id` | `Authorization: Bearer <API_KEY>` | `200 {"deleted": id}` / `404` |
| `GET /api/kur?base=USD&target=TRY` | Hayır | `200 {"base","target","rate","updatedAt","source"}` |

Not: `?token=...` URL parametresi güvenlik gereği reddedilir (`401`).
