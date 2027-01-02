-- A CV's texts are never lost: taking a CV back from the team puts its texts (as the team had them, with any correction)
-- and the note back in "Textos con Claude", ready to assign again. In the database, so it holds wherever the task is removed from.

alter table public.cv_drafts add column team_notes text;

create or replace function public.team_task_texts_back()
returns trigger language plpgsql security definer set search_path to '' as $$
begin
  if old.order_item_id is null or coalesce(nullif(btrim(old.cv_ats), ''), nullif(btrim(old.cv_modern), '')) is null then return null; end if;
  -- Deleting the sale removes its tasks too: nothing to give back to.
  if not exists (select 1 from public.orders where id = old.order_id)
    or not exists (select 1 from public.order_items where id = old.order_item_id) then return null; end if;
  insert into public.cv_drafts as draft (order_item_id, order_id, has_letter, ats_only, status, cv_modern, cv_ats, letter, translations, team_notes, generated_at)
  values (old.order_item_id, old.order_id, old.has_letter, btrim(coalesce(old.cv_modern, '')) = '', 'listo', old.cv_modern, old.cv_ats, old.letter, old.translations, old.notes, now())
  on conflict (order_item_id) do update set
    has_letter = excluded.has_letter, status = 'listo', cv_modern = excluded.cv_modern, cv_ats = excluded.cv_ats, letter = excluded.letter,
    translations = excluded.translations, team_notes = excluded.team_notes, error = null, feedback = null, generated_at = coalesce(draft.generated_at, now());
  return null;
end $$;
revoke execute on function public.team_task_texts_back() from public, anon, authenticated;

create trigger team_task_texts_back after delete on public.team_tasks for each row execute function public.team_task_texts_back();
