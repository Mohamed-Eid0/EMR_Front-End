import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '../../../components/shared/Icon';
import Button from '../../../components/Button';
import SectionCard from '../components/SectionCard';
import { useAddAssistantNote, useAddDoctorNote, useUpdateDoctorNote } from '../hooks';
import { useToast } from '../../../context/useToast';
import { formatDate } from '../../../utils/formatters';
import './NotesTab.css';

/* NotesTab — assistant notes (read by all) + doctor notes (doctor/admin only). */
export default function NotesTab({ followUp, role }) {
  const { t, i18n } = useTranslation(['clinical', 'common']);
  const { showToast } = useToast();
  const lang = i18n.language;

  const isAssistant = role === 'assistant';
  const isDoctor = role === 'doctor' || role === 'admin';

  const addAssistant = useAddAssistantNote();
  const addDoctor = useAddDoctorNote();
  const updateDoctor = useUpdateDoctorNote();

  const [assistantText, setAssistantText] = useState('');
  const [doctorText, setDoctorText] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState('');

  const assistantNotes = followUp?.assistant_notes || [];
  const doctorNotes = followUp?.doctor_notes || [];

  const onAddAssistant = async () => {
    if (!assistantText.trim()) return;
    try {
      await addAssistant.mutateAsync({ followUpId: followUp.id, text: assistantText.trim() });
      setAssistantText('');
      showToast(t('clinical:note_added'), 'success');
    } catch (e) {
      showToast(e?.message || t('common:error'), 'error');
    }
  };

  const onAddDoctor = async () => {
    if (!doctorText.trim()) return;
    try {
      await addDoctor.mutateAsync({ followUpId: followUp.id, text: doctorText.trim() });
      setDoctorText('');
      showToast(t('clinical:note_added'), 'success');
    } catch (e) {
      showToast(e?.message || t('common:error'), 'error');
    }
  };

  const onUpdateDoctor = async () => {
    if (!editingText.trim()) return;
    try {
      await updateDoctor.mutateAsync({
        followUpId: followUp.id,
        id: editingId,
        text: editingText.trim(),
      });
      setEditingId(null);
      setEditingText('');
      showToast(t('common:saved'), 'success');
    } catch (e) {
      showToast(e?.message || t('common:error'), 'error');
    }
  };

  return (
    <div className="notes-tab">
      <SectionCard
        icon="MessageSquare"
        title={t('clinical:assistant_notes')}
        subtitle={t('clinical:assistant_notes_hint')}
        tone="brand"
      >
        {isAssistant && (
          <div className="notes-compose">
            <textarea
              rows={3}
              placeholder={t('clinical:assistant_note_placeholder')}
              value={assistantText}
              onChange={(e) => setAssistantText(e.target.value)}
            />
            <div className="notes-actions">
              <Button
                size="sm"
                variant="primary"
                loading={addAssistant.isPending}
                startIcon={<Icon name="Send" size="sm" />}
                onClick={onAddAssistant}
                disabled={!assistantText.trim()}
              >
                {t('clinical:add_note')}
              </Button>
            </div>
          </div>
        )}
        {assistantNotes.length === 0 ? (
          <p className="text-muted text-sm">{t('clinical:none_recorded')}</p>
        ) : (
          <ul className="notes-list">
            {assistantNotes.map((n) => (
              <li key={n.id} className="note-card">
                <div className="note-head">
                  <Icon name="User" size="xs" />
                  <span className="note-author">{n.author?.full_name || n.author_name || t('clinical:assistant')}</span>
                  {n.created_at && <time>{formatDate(n.created_at, lang, 'Pp')}</time>}
                </div>
                <p className="note-body">{n.text}</p>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      {isDoctor && (
        <SectionCard
          icon="Stethoscope"
          title={t('clinical:doctor_notes')}
          subtitle={t('clinical:doctor_notes_hint')}
          tone="brand"
        >
          <div className="notes-compose">
            <textarea
              rows={3}
              placeholder={t('clinical:doctor_note_placeholder')}
              value={doctorText}
              onChange={(e) => setDoctorText(e.target.value)}
            />
            <div className="notes-actions">
              <Button
                size="sm"
                variant="primary"
                loading={addDoctor.isPending}
                startIcon={<Icon name="Plus" size="sm" />}
                onClick={onAddDoctor}
                disabled={!doctorText.trim()}
              >
                {t('clinical:add_note')}
              </Button>
            </div>
          </div>
          {doctorNotes.length === 0 ? (
            <p className="text-muted text-sm">{t('clinical:none_recorded')}</p>
          ) : (
            <ul className="notes-list">
              {doctorNotes.map((n) => (
                <li key={n.id} className="note-card note-card-doctor">
                  <div className="note-head">
                    <Icon name="Stethoscope" size="xs" />
                    <span className="note-author">{n.author?.full_name || t('clinical:doctor')}</span>
                    {n.created_at && <time>{formatDate(n.created_at, lang, 'Pp')}</time>}
                    <button
                      type="button"
                      className="note-edit-btn"
                      onClick={() => { setEditingId(n.id); setEditingText(n.text || ''); }}
                      aria-label={t('common:edit')}
                    >
                      <Icon name="Pencil" size="xs" />
                    </button>
                  </div>
                  {editingId === n.id ? (
                    <div className="note-edit">
                      <textarea
                        rows={3}
                        value={editingText}
                        onChange={(e) => setEditingText(e.target.value)}
                      />
                      <div className="notes-actions">
                        <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>
                          {t('common:cancel')}
                        </Button>
                        <Button
                          size="sm"
                          variant="primary"
                          loading={updateDoctor.isPending}
                          onClick={onUpdateDoctor}
                          startIcon={<Icon name="Save" size="sm" />}
                        >
                          {t('common:save')}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <p className="note-body">{n.text}</p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </SectionCard>
      )}
    </div>
  );
}
