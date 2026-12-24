-- 24/12 and 31/12/2026: Vale takes orders but doesn't work (her decision, 24/12/2026). Same rows in lib/holidays.ts.
insert into public.holidays (day, name) values ('2026-12-24', 'Nochebuena (Vale no trabaja)'), ('2026-12-31', 'Fin de año (Vale no trabaja)') on conflict (day) do nothing;
