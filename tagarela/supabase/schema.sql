-- Tabela de progresso do Tagarela (sincronização opcional).
create table if not exists public.progress (
  device_id text primary key,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.progress enable row level security;

-- Política simples para protótipo: cada dispositivo grava sua própria linha.
-- Em produção, troque device_id por auth.uid() com Supabase Auth.
create policy "progress upsert" on public.progress for insert with check (true);
create policy "progress update" on public.progress for update using (true);
create policy "progress read" on public.progress for select using (true);
