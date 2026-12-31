import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Upload, FileText, CheckCircle2 } from 'lucide-react';
import { axiosClient } from '../../api/axiosClient';

interface PrescriptionUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const PrescriptionUploadModal: React.FC<PrescriptionUploadModalProps> = ({
  isOpen,
  onClose,
  onSuccess
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [doctorName, setDoctorName] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('prescription', file);
      if (doctorName) formData.append('doctorName', doctorName);

      await axiosClient.post('/prescriptions/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setIsSuccess(true);
      if (onSuccess) onSuccess();
      setTimeout(() => {
        setIsSuccess(false);
        setFile(null);
        setDoctorName('');
        onClose();
      }, 1500);
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Error uploading prescription');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Upload Doctor Prescription (Private S3)">
      {isSuccess ? (
        <div className="text-center py-8">
          <CheckCircle2 className="w-16 h-16 text-emerald-400 mx-auto mb-3 animate-bounce" />
          <h4 className="text-lg font-bold text-slate-100">Prescription Uploaded Successfully!</h4>
          <p className="text-xs text-slate-400 mt-1">
            Stored securely in private S3 storage. Our pharmacist will verify your prescription shortly.
          </p>
        </div>
      ) : (
        <form onSubmit={handleUpload} className="space-y-4">
          <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/50">
            <label className="block text-xs font-bold text-slate-300 mb-2">
              Select Prescription File (Image or PDF)
            </label>
            <input
              type="file"
              accept="image/*,application/pdf"
              onChange={handleFileChange}
              className="w-full text-xs text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-cyan-600 file:text-white hover:file:bg-cyan-500 cursor-pointer"
              required
            />
            {file && (
              <p className="text-xs text-cyan-400 mt-2 font-semibold flex items-center gap-1">
                <FileText className="w-4 h-4" /> Selected: {file.name} ({(file.size / 1024).toFixed(1)} KB)
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">Prescribing Doctor's Name (Optional)</label>
            <input
              type="text"
              placeholder="e.g. Dr. Rajesh Sharma"
              value={doctorName}
              onChange={(e) => setDoctorName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl glass-input text-sm"
            />
          </div>

          <div className="p-3 rounded-xl bg-cyan-950/40 border border-cyan-800/40 text-[11px] text-cyan-300">
            🔒 <strong>Privacy Guarantee</strong>: Your medical documents are never exposed publicly. They are stored in private S3 object storage with pre-signed short-lived URLs.
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" isLoading={isUploading} disabled={!file}>
              <Upload className="w-4 h-4 mr-2" /> Secure Upload
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
};
