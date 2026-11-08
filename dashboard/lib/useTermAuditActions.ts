'use client';

import { Client, SearchTermAudit } from '@/types';
import { applyNegativeTerms, addPositiveKeywords, runTermsAiAudit } from '@/lib/dashboard-api';

interface UseTermAuditActionsProps {
  selectedClient: Client | null;
  terms: SearchTermAudit[];
  setTerms: React.Dispatch<React.SetStateAction<SearchTermAudit[]>>;
  loadClientData: (clientId: string) => Promise<void>;
  setIsApplying: (val: boolean) => void;
  showSuccess: (msg: string) => void;
  showError: (err: unknown, fallback: string) => void;
}

export function useTermAuditActions({
  selectedClient,
  terms,
  setTerms,
  loadClientData,
  setIsApplying,
  showSuccess,
  showError
}: UseTermAuditActionsProps) {
  const handleToggleTerm = (id: number) => {
    setTerms(prev => prev.map(t => t.id === id ? { ...t, selected: !t.selected } : t));
  };

  const handleToggleAll = () => {
    const allSelected = terms.every(t => t.selected);
    setTerms(prev => prev.map(t => ({ ...t, selected: !allSelected })));
  };

  const handleChangeMatchType = (id: number, matchType: 'PHRASE' | 'EXACT') => {
    setTerms(prev => prev.map(t => t.id === id ? { ...t, match_type: matchType } : t));
  };

  const handleEditTargetKeyword = (id: number, val: string) => {
    setTerms(prev => prev.map(t => t.id === id ? { ...t, target_keyword: val } : t));
  };

  const handleAddCustomNegative = async (keyword: string, matchType: 'PHRASE' | 'EXACT') => {
    if (!selectedClient || !keyword.trim()) return;
    setIsApplying(true);
    try {
      await applyNegativeTerms(selectedClient.id, [{ term: keyword.trim().toLowerCase(), matchType }]);
      showSuccess(`¡Palabra "${keyword.trim()}" bloqueada en Google Ads con éxito!`);
      await loadClientData(selectedClient.id);
    } catch (err) {
      showError(err, 'Error al bloquear palabra');
    } finally {
      setIsApplying(false);
    }
  };

  const handleApplySelection = async () => {
    if (!selectedClient) return;
    const selected = terms.filter(t => t.selected);
    if (selected.length === 0) return;
    setIsApplying(true);
    try {
      await applyNegativeTerms(selectedClient.id, selected.map(t => ({
        id: t.id,
        term: t.target_keyword || t.search_term,
        matchType: t.match_type || 'PHRASE'
      })));
      showSuccess(`¡Éxito! Se han enviado ${selected.length} palabras negativas a Google Ads.`);
      setTerms(prev => prev.map(t => t.selected ? { ...t, selected: false, status: 'APPLIED' } : t));
    } catch (err) {
      showError(err, 'Error al aplicar selección');
    } finally {
      setIsApplying(false);
    }
  };

  const handleScaleTerm = async (term: SearchTermAudit) => {
    if (!selectedClient) return;
    setIsApplying(true);
    try {
      await addPositiveKeywords(selectedClient.id, [{ id: term.id, keyword: term.search_term, matchType: 'EXACT' }]);
      showSuccess(`¡Término "${term.search_term}" añadido en EXACTA a Google Ads!`);
      setTerms(prev => prev.map(t => t.id === term.id ? { ...t, status: 'APPLIED' } : t));
    } catch (err) {
      showError(err, 'Error al escalar término');
    } finally {
      setIsApplying(false);
    }
  };

  const handleScaleBulk = async () => {
    if (!selectedClient) return;
    const selectedWinners = terms.filter(t => t.selected && (t.status === 'OPPORTUNITY' || t.conversions >= 1));
    if (selectedWinners.length === 0) return;
    setIsApplying(true);
    try {
      await addPositiveKeywords(selectedClient.id, selectedWinners.map(t => ({
        id: t.id,
        keyword: t.search_term,
        matchType: 'EXACT'
      })));
      showSuccess(`¡Éxito! Se han añadido ${selectedWinners.length} palabras ganadoras en EXACTA a Google Ads.`);
      setTerms(prev => prev.map(t => t.selected ? { ...t, selected: false, status: 'APPLIED' } : t));
    } catch (err) {
      showError(err, 'Error al escalar en lote');
    } finally {
      setIsApplying(false);
    }
  };

  const handleAiAudit = async () => {
    if (!selectedClient) return;
    setIsApplying(true);
    try {
      const res = await runTermsAiAudit(selectedClient.id);
      showSuccess(res.message || 'Auditoría del Agente IA completada con éxito.');
      await loadClientData(selectedClient.id);
    } catch (err) {
      showError(err, 'Error al ejecutar auditoría del Agente IA');
    } finally {
      setIsApplying(false);
    }
  };

  return {
    handleToggleTerm,
    handleToggleAll,
    handleChangeMatchType,
    handleEditTargetKeyword,
    handleAddCustomNegative,
    handleApplySelection,
    handleScaleTerm,
    handleScaleBulk,
    handleAiAudit
  };
}

