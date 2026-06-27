import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import Button from '../../components/Button';
import './ClinicalNotes.css';

const ClinicalNotes = ({ notes = '', onSave, createdBy }) => {
    const [noteText, setNoteText] = useState(notes);
    const [hasChanges, setHasChanges] = useState(false);

    useEffect(() => {
        setNoteText(notes);
    }, [notes]);

    const handleSave = () => {
        onSave(noteText);
        setHasChanges(false);
    };

    return (
        <div className="clinical-notes">
            <h3>Clinical Notes</h3>

            <div className="notes-info">
                <span>Last updated: {format(new Date(), 'MMM dd, yyyy HH:mm')}</span>
                {createdBy && <span>By: {createdBy}</span>}
            </div>

            <textarea
                className="notes-textarea"
                value={noteText}
                onChange={(e) => {
                    setNoteText(e.target.value);
                    setHasChanges(true);
                }}
                placeholder="Enter clinical notes, observations, treatment plan, prescriptions, etc..."
                rows={15}
            />

            <div className="form-actions">
                <Button variant="primary" onClick={handleSave} disabled={!hasChanges}>
                    {hasChanges ? 'Save Changes' : 'Saved'}
                </Button>
            </div>
        </div>
    );
};

export default ClinicalNotes;
