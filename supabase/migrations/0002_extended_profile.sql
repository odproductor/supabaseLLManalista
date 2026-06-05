-- Amplía el perfil del solicitante con más variables para la evaluación.
-- Ejecuta este script si ya creaste la base con 0001_init.sql (versión anterior).

create type marital_status as enum ('single', 'married', 'free_union', 'divorced', 'widowed');
create type education_level as enum ('primary', 'secondary', 'technical', 'university', 'postgraduate');
create type housing_status as enum ('own', 'mortgaged', 'rented', 'family');

alter table public.users
  add column if not exists marital_status marital_status not null default 'single',
  add column if not exists education_level education_level not null default 'secondary',
  add column if not exists dependents int not null default 0,
  add column if not exists housing_status housing_status not null default 'rented',
  add column if not exists other_income numeric not null default 0,
  add column if not exists savings numeric not null default 0,
  add column if not exists active_credit_lines int not null default 0;
