-- Restringe el acceso a usuarios autenticados (login obligatorio).
-- Reemplaza las políticas abiertas de 0001 por políticas solo para el rol "authenticated".

drop policy if exists "acceso lectura/escritura usuarios" on public.users;
drop policy if exists "acceso lectura/escritura evaluaciones" on public.risk_assessments;

create policy "usuarios: solo autenticados" on public.users
  for all to authenticated using (true) with check (true);

create policy "evaluaciones: solo autenticados" on public.risk_assessments
  for all to authenticated using (true) with check (true);
