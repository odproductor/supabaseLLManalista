-- Esquema inicial: solicitantes y evaluaciones de riesgo.

create extension if not exists "pgcrypto";

create type employment_status as enum ('employed', 'self_employed', 'unemployed', 'retired');
create type marital_status as enum ('single', 'married', 'free_union', 'divorced', 'widowed');
create type education_level as enum ('primary', 'secondary', 'technical', 'university', 'postgraduate');
create type housing_status as enum ('own', 'mortgaged', 'rented', 'family');
create type risk_verdict as enum ('approve', 'review', 'reject');
create type risk_level as enum ('low', 'medium', 'high');

create table public.users (
  id uuid primary key default gen_random_uuid(),
  national_id text not null unique,
  full_name text not null,
  email text not null,
  phone text not null,
  age int not null check (age >= 18),
  marital_status marital_status not null default 'single',
  education_level education_level not null default 'secondary',
  dependents int not null default 0,
  employment_status employment_status not null,
  employment_years numeric not null default 0,
  housing_status housing_status not null default 'rented',
  monthly_income numeric not null default 0,
  other_income numeric not null default 0,
  monthly_expenses numeric not null default 0,
  existing_debt numeric not null default 0,
  savings numeric not null default 0,
  credit_score int not null default 0 check (credit_score between 0 and 1000),
  active_credit_lines int not null default 0,
  late_payments_last_12m int not null default 0,
  has_bankruptcy boolean not null default false,
  requested_amount numeric not null default 0,
  loan_term_months int not null default 12,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index users_national_id_idx on public.users (national_id);
create index users_full_name_idx on public.users (full_name);

create table public.risk_assessments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  verdict risk_verdict not null,
  risk_level risk_level not null,
  score int not null check (score between 0 and 100),
  reasoning text not null,
  key_factors text[] not null default '{}',
  max_recommended_amount numeric not null default 0,
  model text not null,
  created_at timestamptz not null default now()
);

create index risk_assessments_user_id_idx on public.risk_assessments (user_id, created_at desc);

-- Mantiene updated_at al editar un usuario.
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger users_set_updated_at
  before update on public.users
  for each row execute function public.set_updated_at();

-- RLS habilitado. Solo usuarios autenticados (login) pueden leer/escribir.
alter table public.users enable row level security;
alter table public.risk_assessments enable row level security;

create policy "usuarios: solo autenticados" on public.users
  for all to authenticated using (true) with check (true);

create policy "evaluaciones: solo autenticados" on public.risk_assessments
  for all to authenticated using (true) with check (true);
