# Lịch việc & thu chi v2 (PWA)

Chạy thử: `npm install` rồi `npm run dev`. Build: `npm run build`.
Không có khóa Supabase => tự chạy Offline/Demo (localStorage + IndexedDB), không báo lỗi.

## Bật đăng nhập + đồng bộ laptop <-> điện thoại (Supabase, miễn phí)
1. Tạo project tại supabase.com. Vào SQL Editor, chạy:

```sql
create table user_data (
  user_id uuid primary key references auth.users on delete cascade,
  data jsonb not null default '{}',
  updated_at timestamptz default now()
);
alter table user_data enable row level security;
create policy "own row" on user_data for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

insert into storage.buckets (id, name, public) values ('moments', 'moments', false);
create policy "own photos" on storage.objects for all
  using (bucket_id = 'moments' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'moments' and (storage.foldername(name))[1] = auth.uid()::text);
```
2. Project Settings > API: lấy Project URL và anon public key.
3. Local: copy `.env.example` thành `.env`, điền 2 giá trị.
   Vercel: Settings > Environment Variables, thêm `VITE_SUPABASE_URL` và `VITE_SUPABASE_ANON_KEY`, rồi Redeploy.
4. Authentication > Providers > Email: nếu muốn đăng ký xong dùng ngay, tắt "Confirm email".

## Deploy
Đẩy lên GitHub, import vào Vercel (Vite tự nhận) và Deploy. Cài như app: iPhone (Safari) Chia sẻ > Thêm vào Màn hình chính; Android (Chrome) menu > Cài đặt ứng dụng.

Đồng bộ theo kiểu "bản mới nhất thắng" (last-write-wins) cho toàn bộ dữ liệu của tài khoản; ảnh lưu ở Storage riêng từng người dùng.
