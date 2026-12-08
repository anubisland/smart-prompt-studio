import React, { useMemo, useRef, useState } from 'react';
import {
  Archive,
  Check,
  Download,
  Edit3,
  FolderOpen,
  Search,
  Star,
  Trash2,
  Upload,
  X
} from 'lucide-react';
import { WORKFLOWS } from '../data/workflows';
import { formatBytes } from '../utils/vaultDb';

const PAGE_SIZE = 12;

export default function VaultModal({
  isOpen,
  onClose,
  items,
  importMode,
  lang,
  t,
  onOpenItem,
  onToggleStar,
  onRenameItem,
  onDeleteItem,
  onBackupExport,
  onBackupImport
}) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [editingId, setEditingId] = useState(null);
  const [editingTitle, setEditingTitle] = useState('');
  const backupInputRef = useRef(null);

  const workflowMap = useMemo(() => {
    const map = new Map();
    WORKFLOWS.forEach((w) => map.set(w.id, w));
    return map;
  }, []);

  const totalBytes = useMemo(
    () => items.reduce((acc, item) => acc + (item.sizeBytes || 0), 0),
    [items]
  );

  const countsByWorkflow = useMemo(() => {
    const counts = { all: items.length, starred: 0 };
    for (const item of items) {
      if (item.starred) counts.starred++;
      counts[item.workflowId] = (counts[item.workflowId] || 0) + 1;
    }
    return counts;
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (activeCategory === 'starred' && !item.starred) return false;
      if (activeCategory !== 'all' && activeCategory !== 'starred' && item.workflowId !== activeCategory) {
        return false;
      }
      if (!q) return true;
      return (
        (item.title || '').toLowerCase().includes(q) ||
        (item.snippet || '').toLowerCase().includes(q)
      );
    });
  }, [items, activeCategory, searchQuery]);

  if (!isOpen) return null;

  const displayedItems = filteredItems.slice(0, visibleCount);
  const hasMore = filteredItems.length > visibleCount;

  const handleSaveRename = (id) => {
    if (editingTitle.trim()) {
      onRenameItem(id, editingTitle.trim());
    }
    setEditingId(null);
    setEditingTitle('');
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card vault-modal-card" onClick={(e) => e.stopPropagation()}>
        {/* HEADER */}
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Archive size={20} color="#E8C96B" />
            <div>
              <h3 style={{ margin: 0 }}>
                {importMode ? t.pickFromHistoryBtn : t.vaultTitle}
              </h3>
              <span style={{ fontSize: '0.76rem', color: '#cbd9f5' }}>
                {t.vaultStats
                  .replace('{count}', String(items.length))
                  .replace('{size}', formatBytes(totalBytes))}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {!importMode && (
              <>
                <button
                  type="button"
                  className="header-btn"
                  style={{ padding: '6px 11px', fontSize: '0.78rem' }}
                  onClick={onBackupExport}
                  disabled={items.length === 0}
                >
                  <Download size={14} />
                  <span>{t.vaultBackupBtn}</span>
                </button>
                <input
                  ref={backupInputRef}
                  type="file"
                  accept=".json"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) onBackupImport(f);
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  className="header-btn"
                  style={{ padding: '6px 11px', fontSize: '0.78rem' }}
                  onClick={() => backupInputRef.current?.click()}
                >
                  <Upload size={14} />
                  <span>{t.vaultRestoreBtn}</span>
                </button>
              </>
            )}
            <button
              type="button"
              className="header-btn"
              style={{ padding: '6px 10px' }}
              onClick={onClose}
              aria-label={t.close}
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* SEARCH + CATEGORY TABS */}
        <div className="vault-controls">
          <div className="vault-search-wrap">
            <Search size={16} color="#64748b" />
            <input
              type="text"
              className="vault-search-input"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder={t.vaultSearchPlaceholder}
            />
          </div>

          <div className="vault-tabs-scroll">
            <button
              type="button"
              className={`vault-cat-pill ${activeCategory === 'all' ? 'active' : ''}`}
              onClick={() => {
                setActiveCategory('all');
                setVisibleCount(PAGE_SIZE);
              }}
            >
              {t.vaultAllTab} ({countsByWorkflow.all || 0})
            </button>
            <button
              type="button"
              className={`vault-cat-pill ${activeCategory === 'starred' ? 'active' : ''}`}
              onClick={() => {
                setActiveCategory('starred');
                setVisibleCount(PAGE_SIZE);
              }}
            >
              ★ {t.vaultStarredTab} ({countsByWorkflow.starred || 0})
            </button>
            {WORKFLOWS.map((wf) => (
              <button
                key={wf.id}
                type="button"
                className={`vault-cat-pill ${activeCategory === wf.id ? 'active' : ''}`}
                onClick={() => {
                  setActiveCategory(wf.id);
                  setVisibleCount(PAGE_SIZE);
                }}
              >
                {wf.title[lang]} ({countsByWorkflow[wf.id] || 0})
              </button>
            ))}
          </div>
        </div>

        {/* LIST BODY */}
        <div className="modal-body vault-list-body">
          {displayedItems.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '36px 16px', color: '#64748b' }}>
              <FolderOpen size={38} color="#94a3b8" />
              <p style={{ marginTop: 10 }}>{t.vaultEmpty}</p>
            </div>
          ) : (
            <>
              <div className="vault-items-grid">
                {displayedItems.map((item) => {
                  const wf = workflowMap.get(item.workflowId) || WORKFLOWS[0];
                  const isEditing = editingId === item.id;
                  const dateText =
                    item.createdAtLabel ||
                    new Date(item.updatedAt || item.createdAt || Date.now()).toLocaleDateString(
                      lang === 'ar' ? 'ar-EG' : 'en-US'
                    );

                  return (
                    <div
                      key={item.id}
                      className="vault-item-card"
                      style={{
                        borderColor: wf.pastel.border,
                        background: '#ffffff'
                      }}
                    >
                      <div className="vault-item-top">
                        <span
                          className="vault-wf-badge"
                          style={{
                            background: wf.pastel.badgeBg,
                            color: wf.pastel.accent
                          }}
                        >
                          {wf.title[lang]}
                        </span>
                        <div className="vault-icon-actions">
                          {!importMode && (
                            <>
                              <button
                                type="button"
                                className={`vault-mini-btn ${item.starred ? 'starred' : ''}`}
                                title={t.vaultStarredTab}
                                onClick={() => onToggleStar(item.id)}
                              >
                                <Star size={14} fill={item.starred ? '#D4AF37' : 'none'} />
                              </button>
                              <button
                                type="button"
                                className="vault-mini-btn"
                                title={t.vaultRename}
                                onClick={() => {
                                  setEditingId(item.id);
                                  setEditingTitle(item.title);
                                }}
                              >
                                <Edit3 size={14} />
                              </button>
                              <button
                                type="button"
                                className="vault-mini-btn danger"
                                title={t.deleteSaved}
                                onClick={() => onDeleteItem(item.id)}
                              >
                                <Trash2 size={14} />
                              </button>
                            </>
                          )}
                        </div>
                      </div>

                      {isEditing ? (
                        <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                          <input
                            type="text"
                            className="studio-input"
                            style={{ padding: '6px 10px', fontSize: '0.84rem' }}
                            value={editingTitle}
                            onChange={(e) => setEditingTitle(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleSaveRename(item.id);
                            }}
                          />
                          <button
                            type="button"
                            className="btn btn-primary"
                            style={{ padding: '6px 10px' }}
                            onClick={() => handleSaveRename(item.id)}
                          >
                            <Check size={14} />
                          </button>
                        </div>
                      ) : (
                        <h4 className="vault-item-title">{item.title}</h4>
                      )}

                      {item.snippet && <p className="vault-item-snippet">{item.snippet}</p>}

                      <div className="vault-item-footer">
                        <span className="vault-item-date">
                          {dateText} • {formatBytes(item.sizeBytes || 0)}
                        </span>
                        <button
                          type="button"
                          className="btn btn-primary"
                          style={{ padding: '6px 12px', fontSize: '0.8rem', borderRadius: 10 }}
                          onClick={() => onOpenItem(item)}
                        >
                          {importMode ? t.pickFromHistoryBtn : t.loadSaved}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {hasMore && (
                <div style={{ textAlign: 'center', marginTop: 14 }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                  >
                    {t.vaultLoadMore} ({filteredItems.length - visibleCount})
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
