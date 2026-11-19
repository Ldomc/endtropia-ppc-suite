-- Migration: fix-channel-expenses-grant
-- Description: Grant table-level UPDATE to authenticated role for channel_expenses to allow PostgREST upsert (INSERT ... ON CONFLICT DO UPDATE).
-- Mutation of store_id is already protected by trg_channel_expenses_immutable_store trigger.

GRANT UPDATE ON public.channel_expenses TO authenticated;
