-- Rode isto no Supabase: painel do projeto > SQL Editor > New query > Run.

create table if not exists public.waitlist (
  id         bigint generated always as identity primary key,
  name       text not null check (char_length(name) between 1 and 80),
  email      text not null check (char_length(email) <= 160 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]{2,}$'),
  source     text check (char_length(source) <= 100),
  created_at timestamptz not null default now()
);

-- Um e-mail só entra uma vez (repetido devolve 409 e a página avisa "já está na lista").
create unique index if not exists waitlist_email_key on public.waitlist (lower(email));

-- Segurança: o site (chave anon) só pode INSERIR. Ninguém de fora consegue ler a lista.
alter table public.waitlist enable row level security;

drop policy if exists "anon pode entrar na lista" on public.waitlist;
create policy "anon pode entrar na lista"
  on public.waitlist for insert
  to anon
  with check (true);

-- Para ver os inscritos: Table Editor > waitlist (ou exporte em CSV por lá).
-- Contagem rápida:
--   select count(*) from public.waitlist;
