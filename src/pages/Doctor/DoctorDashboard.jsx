import { useState } from 'react';
import { usePatient } from '../../context/PatientContext';
import { useAuth } from '../../context/AuthContext';
import VitalsForm from './VitalsForm';
import SymptomsSelector from './SymptomsSelector';
import InvestigationsPanel from './InvestigationsPanel';
import DiagnosisSelector from './DiagnosisSelector';
import ClinicalNotes from './ClinicalNotes';
import FileAttachments from './FileAttachments';
import PatientSearch from '../../components/PatientSearch';
import DoctorDashboardHome from './DoctorDashboardHome';
import './DoctorDashboard.css';

const DoctorDashboard = () => {
    const { currentPatient, getCurrentVisit, updateVisit, currentVisitId } = usePatient();
    const { currentUser } = useAuth();
    const [activeTab, setActiveTab] = useState('vitals');

    const currentVisit = getCurrentVisit();

    const handleSaveVisit = (field, value) => {
        if (!currentVisit || !currentPatient) return;
        updateVisit(currentVisitId, { [field]: value });
    };

    if (!currentPatient) {
        return <DoctorDashboardHome />;
    }

    if (!currentVisit) {
        return (
            <div className="doctor-dashboard">
                <div className="page-header">
                    <h1 className="page-title">Clinical Workspace</h1>
                    <p className="page-subtitle">No active visit for {currentPatient.name}</p>
                </div>
                <div className="card">
                    <p>Please create a new visit from the receptionist module or select an existing visit.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="doctor-dashboard">
            <div className="dashboard-content">
                {/* Tab Navigation */}
                <div className="tabs-container">
                    <div className="tabs">
                        <button
                            className={`tab ${activeTab === 'vitals' ? 'active' : ''}`}
                            onClick={() => setActiveTab('vitals')}
                        >
                            📊 Vitals
                        </button>
                        <button
                            className={`tab ${activeTab === 'symptoms' ? 'active' : ''}`}
                            onClick={() => setActiveTab('symptoms')}
                        >
                            🩺 Symptoms
                        </button>
                        <button
                            className={`tab ${activeTab === 'investigations' ? 'active' : ''}`}
                            onClick={() => setActiveTab('investigations')}
                        >
                            🔬 Investigations
                        </button>
                        <button
                            className={`tab ${activeTab === 'diagnosis' ? 'active' : ''}`}
                            onClick={() => setActiveTab('diagnosis')}
                        >
                            📝 Diagnosis
                        </button>
                        <button
                            className={`tab ${activeTab === 'notes' ? 'active' : ''}`}
                            onClick={() => setActiveTab('notes')}
                        >
                            📋 Notes
                        </button>
                        <button
                            className={`tab ${activeTab === 'attachments' ? 'active' : ''}`}
                            onClick={() => setActiveTab('attachments')}
                        >
                            📎 Files
                        </button>
                    </div>
                </div>

                {/* Tab Content */}
                <div className="tab-content">
                    {activeTab === 'vitals' && (
                        <VitalsForm
                            vitals={currentVisit.vitals || {}}
                            onSave={(vitals) => handleSaveVisit('vitals', vitals)}
                        />
                    )}

                    {activeTab === 'symptoms' && (
                        <SymptomsSelector
                            selectedSymptoms={currentVisit.symptoms || []}
                            onSave={(symptoms) => handleSaveVisit('symptoms', symptoms)}
                        />
                    )}

                    {activeTab === 'investigations' && (
                        <InvestigationsPanel
                            investigations={currentVisit.investigations || {}}
                            onSave={(investigations) => handleSaveVisit('investigations', investigations)}
                        />
                    )}

                    {activeTab === 'diagnosis' && (
                        <DiagnosisSelector
                            diagnoses={currentVisit.diagnoses || []}
                            onSave={(diagnoses) => handleSaveVisit('diagnoses', diagnoses)}
                        />
                    )}

                    {activeTab === 'notes' && (
                        <ClinicalNotes
                            notes={currentVisit.clinicalNotes || ''}
                            onSave={(notes) => handleSaveVisit('clinicalNotes', notes)}
                            createdBy={currentUser?.username}
                        />
                    )}

                    {activeTab === 'attachments' && (
                        <FileAttachments
                            attachments={currentVisit.attachments || []}
                            onSave={(attachments) => handleSaveVisit('attachments', attachments)}
                        />
                    )}
                </div>
            </div>
        </div>
    );
};

export default DoctorDashboard;
