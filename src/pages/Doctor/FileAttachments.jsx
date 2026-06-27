import { useState, useRef } from 'react';
import { storageService } from '../../services/storageService';
import { useToast } from '../../context/ToastContext';
import Button from '../../components/Button';
import './FileAttachments.css';

const FileAttachments = ({ attachments = [], onSave }) => {
    const { showToast } = useToast();
    const [files, setFiles] = useState(attachments);
    const [isUploading, setIsUploading] = useState(false);
    const [hasChanges, setHasChanges] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef(null);

    const handleFileSelect = async (e) => {
        const selectedFiles = Array.from(e.target.files);
        await processFiles(selectedFiles);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = async (e) => {
        e.preventDefault();
        setIsDragging(false);
        const droppedFiles = Array.from(e.dataTransfer.files);
        await processFiles(droppedFiles);
    };

    const processFiles = async (selectedFiles) => {
        if (selectedFiles.length === 0) return;

        setIsUploading(true);

        try {
            const uploadedFiles = await Promise.all(
                selectedFiles.map(file => storageService.saveFile(file))
            );

            const updatedFiles = [...files, ...uploadedFiles];
            setFiles(updatedFiles);
            setHasChanges(true);
        } catch (error) {
            console.error('File upload error:', error);
            showToast('Error uploading files', 'error');
        } finally {
            setIsUploading(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const removeFile = (fileId) => {
        const updatedFiles = files.filter(f => f.id !== fileId);
        setFiles(updatedFiles);
        setHasChanges(true);
    };

    const handleSave = () => {
        onSave(files);
        setHasChanges(false);
    };

    const formatFileSize = (bytes) => {
        if (bytes < 1024) return bytes + ' bytes';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    };

    const getFileIcon = (fileType) => {
        if (fileType.startsWith('image/')) return '🖼️';
        if (fileType === 'application/pdf') return '📄';
        return '📎';
    };

    return (
        <div className="file-attachments">
            <h3>File Attachments</h3>

            <div
                className={`upload-dropzone ${isDragging ? 'dragging' : ''}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
            >
                <div className="upload-content">
                    <span className="upload-icon">☁️</span>
                    <h4>Drag & Drop files here</h4>
                    <p className="upload-subtext">or click to browse from your computer</p>

                    <input
                        type="file"
                        id="file-input"
                        multiple
                        accept=".pdf,.jpg,.jpeg,.png"
                        onChange={handleFileSelect}
                        style={{ display: 'none' }}
                        ref={fileInputRef}
                    />
                    <Button
                        variant="outline"
                        disabled={isUploading}
                        onClick={() => fileInputRef.current.click()}
                    >
                        {isUploading ? 'Uploading...' : 'Browse Files'}
                    </Button>
                    <p className="upload-limits">
                        Supported: PDF, JPG, PNG (Max 5MB)
                    </p>
                </div>
            </div>

            {files.length > 0 ? (
                <div className="files-list">
                    <h4>Attached Files ({files.length})</h4>
                    <div className="files-grid">
                        {files.map((file) => (
                            <div key={file.id} className="file-card">
                                <div className="file-preview">
                                    {file.type.startsWith('image/') ? (
                                        <img src={file.data} alt={file.name} />
                                    ) : (
                                        <div className="file-type-icon">{getFileIcon(file.type)}</div>
                                    )}
                                </div>
                                <div className="file-info-compact">
                                    <span className="file-name" title={file.name}>{file.name}</span>
                                    <span className="file-size">{formatFileSize(file.size)}</span>
                                </div>
                                <div className="file-card-actions">
                                    <button
                                        onClick={() => {
                                            const win = window.open();
                                            win.document.write('<iframe src="' + file.data + '" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>');
                                        }}
                                        className="icon-btn view"
                                        title="View"
                                    >
                                        👁️
                                    </button>
                                    <a href={file.data} download={file.name} className="icon-btn download" title="Download">
                                        ⬇️
                                    </a>
                                    <button onClick={() => removeFile(file.id)} className="icon-btn delete" title="Remove">
                                        🗑️
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="empty-files-state">
                    <p>No files attached to this visit yet.</p>
                </div>
            )}

            <div className="form-actions sticky-save">
                <Button variant="primary" onClick={handleSave} disabled={!hasChanges}>
                    {hasChanges ? 'Save Changes' : 'Saved'}
                </Button>
            </div>
        </div>
    );
};

export default FileAttachments;
