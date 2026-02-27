import React, { useState, useEffect } from 'react';
import api from '../services/api';

interface MedicalRecord {
  _id: string;
  type: string;
  title: string;
  description?: string;
  date: string;
  medication?: {
    name: string;
    dosage: string;
    frequency: string;
    startDate?: string;
    endDate?: string;
  };
  vaccination?: {
    name: string;
    dose: string;
    nextDueDate?: string;
    provider?: string;
  };
  checkup?: {
    type: string;
    doctor?: string;
    notes?: string;
    nextAppointment?: string;
  };
  report?: {
    reportType: string; // Changed from 'type' to 'reportType' to match backend schema
    fileUrl: string;
    fileName: string;
    doctor?: string;
    findings?: string;
    suggestions?: {
      dietPlan: {
        breakfast: string;
        lunch: string;
        dinner: string;
        snacks: string;
        notes: string;
      };
      exercises: Array<{
        name: string;
        duration: string;
        frequency: string;
        description: string;
      }>;
      generalRecommendations: string;
      analysisDate: string;
    };
  };
}

const Medical: React.FC = () => {
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [upcoming, setUpcoming] = useState<MedicalRecord[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadFormData, setUploadFormData] = useState({
    title: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    doctor: '',
    reportType: 'Medical Report'
  });
  const [formData, setFormData] = useState({
    type: 'medication',
    title: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    medication: {
      name: '',
      dosage: '',
      frequency: '',
      startDate: '',
      endDate: '',
    },
    vaccination: {
      name: '',
      dose: '',
      nextDueDate: '',
      provider: '',
    },
    checkup: {
      type: '',
      doctor: '',
      notes: '',
      nextAppointment: '',
    },
  });

  useEffect(() => {
    fetchRecords();
  }, []);

  const fetchRecords = async () => {
    try {
      const [recordsRes, upcomingRes] = await Promise.all([
        api.get('/medical'),
        api.get('/medical/upcoming'),
      ]);
      setRecords(recordsRes.data);
      setUpcoming(upcomingRes.data);
    } catch (error) {
      console.error('Error fetching records:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: any = {
        type: formData.type,
        title: formData.title,
        description: formData.description,
        date: formData.date,
      };

      if (formData.type === 'medication') {
        payload.medication = formData.medication;
      } else if (formData.type === 'vaccination') {
        payload.vaccination = formData.vaccination;
      } else if (formData.type === 'checkup') {
        payload.checkup = formData.checkup;
      }

      await api.post('/medical', payload);
      setShowForm(false);
      resetForm();
      fetchRecords();
    } catch (error: any) {
      alert('Error creating record: ' + (error.response?.data?.message || error.message));
    }
  };

  const resetForm = () => {
    setFormData({
      type: 'medication',
      title: '',
      description: '',
      date: new Date().toISOString().split('T')[0],
      medication: { name: '', dosage: '', frequency: '', startDate: '', endDate: '' },
      vaccination: { name: '', dose: '', nextDueDate: '', provider: '' },
      checkup: { type: '', doctor: '', notes: '', nextAppointment: '' },
    });
  };

  const deleteRecord = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this record?')) {
      return;
    }
    try {
      await api.delete(`/medical/${id}`);
      fetchRecords();
    } catch (error) {
      console.error('Error deleting record:', error);
      alert('Error deleting record');
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
        alert('Please select a PDF file only!');
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        alert('File size must be less than 10MB');
        return;
      }
      setSelectedFile(file);
      if (!uploadFormData.title) {
        setUploadFormData({ ...uploadFormData, title: file.name.replace('.pdf', '') });
      }
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      alert('Please select a PDF file');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('pdfFile', selectedFile);
      formData.append('title', uploadFormData.title);
      formData.append('description', uploadFormData.description);
      formData.append('date', uploadFormData.date);
      formData.append('doctor', uploadFormData.doctor);
      formData.append('reportType', uploadFormData.reportType);

      const response = await api.post('/medical/upload', formData);

      alert('Medical report uploaded successfully! Diet plan and exercise suggestions have been generated.');
      setShowUploadModal(false);
      setSelectedFile(null);
      setUploadFormData({
        title: '',
        description: '',
        date: new Date().toISOString().split('T')[0],
        doctor: '',
        reportType: 'Medical Report'
      });
      fetchRecords();
    } catch (error: any) {
      console.error('Upload error:', error);
      alert('Error uploading file: ' + (error.response?.data?.message || error.message));
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="px-4 py-6">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Medical Records</h1>
          <p className="text-gray-600 mt-1">Track medications, vaccinations, and checkups</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowUploadModal(true)}
            className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 flex items-center gap-2"
          >
            <span>📄</span> Upload PDF
          </button>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-primary-600 text-white px-6 py-2 rounded-md hover:bg-primary-700"
          >
            {showForm ? 'Cancel' : '+ Set Reminder'}
          </button>
        </div>
      </div>

      {/* Upcoming Reminders */}
      {upcoming.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">⚠️ Upcoming Reminders</h2>
          <div className="space-y-3">
            {upcoming.map((record) => (
              <div key={record._id} className="bg-white rounded-lg p-4">
                <h3 className="font-semibold">{record.title}</h3>
                <p className="text-sm text-gray-600">
                  {record.vaccination?.nextDueDate && `Next due: ${new Date(record.vaccination.nextDueDate).toLocaleDateString()}`}
                  {record.checkup?.nextAppointment && `Next appointment: ${new Date(record.checkup.nextAppointment).toLocaleDateString()}`}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Form */}
      {showForm && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Add Medical Record</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
              >
                <option value="medication">Medication</option>
                <option value="vaccination">Vaccination</option>
                <option value="checkup">Checkup</option>
                <option value="report">Report</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
              />
            </div>

            {formData.type === 'medication' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Medication Name</label>
                  <input
                    type="text"
                    required
                    value={formData.medication.name}
                    onChange={(e) => setFormData({
                      ...formData,
                      medication: { ...formData.medication, name: e.target.value }
                    })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Dosage</label>
                  <input
                    type="text"
                    required
                    value={formData.medication.dosage}
                    onChange={(e) => setFormData({
                      ...formData,
                      medication: { ...formData.medication, dosage: e.target.value }
                    })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Frequency</label>
                  <input
                    type="text"
                    required
                    value={formData.medication.frequency}
                    onChange={(e) => setFormData({
                      ...formData,
                      medication: { ...formData.medication, frequency: e.target.value }
                    })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
                    placeholder="e.g., Once daily, Twice daily"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
                  <input
                    type="date"
                    value={formData.medication.endDate}
                    onChange={(e) => setFormData({
                      ...formData,
                      medication: { ...formData.medication, endDate: e.target.value }
                    })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
                  />
                </div>
              </div>
            )}

            {formData.type === 'vaccination' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Vaccine Name</label>
                  <input
                    type="text"
                    required
                    value={formData.vaccination.name}
                    onChange={(e) => setFormData({
                      ...formData,
                      vaccination: { ...formData.vaccination, name: e.target.value }
                    })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Next Due Date</label>
                  <input
                    type="date"
                    value={formData.vaccination.nextDueDate}
                    onChange={(e) => setFormData({
                      ...formData,
                      vaccination: { ...formData.vaccination, nextDueDate: e.target.value }
                    })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
                  />
                </div>
              </div>
            )}

            {formData.type === 'checkup' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Checkup Type</label>
                  <input
                    type="text"
                    required
                    value={formData.checkup.type}
                    onChange={(e) => setFormData({
                      ...formData,
                      checkup: { ...formData.checkup, type: e.target.value }
                    })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
                    placeholder="e.g., Annual physical, Dental checkup"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Next Appointment</label>
                  <input
                    type="date"
                    value={formData.checkup.nextAppointment}
                    onChange={(e) => setFormData({
                      ...formData,
                      checkup: { ...formData.checkup, nextAppointment: e.target.value }
                    })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
              <input
                type="date"
                required
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
              />
            </div>

            <button
              type="submit"
              className="bg-primary-600 text-white px-6 py-2 rounded-md hover:bg-primary-700"
            >
              Save Record
            </button>
          </form>
        </div>
      )}

      {/* Records List */}
      <div>
        <h2 className="text-xl font-semibold mb-4">
          All Records {records.length > 0 && <span className="text-sm text-gray-500 font-normal">({records.length} total)</span>}
        </h2>
        {records.length > 0 ? (
          <div className="space-y-4">
            {records
              .filter((record, index, self) => 
                // Remove duplicates based on _id
                index === self.findIndex(r => r._id === record._id)
              )
              .map((record) => (
              <div key={record._id} className="bg-white rounded-lg shadow-md p-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-semibold">{record.title}</h3>
                    <p className="text-sm text-gray-600 capitalize">{record.type}</p>
                    <p className="text-sm text-gray-500 mt-1">
                      {new Date(record.date).toLocaleDateString()}
                    </p>
                    {record.medication && (
                      <p className="text-sm text-gray-700 mt-2">
                        {record.medication.name} - {record.medication.dosage} ({record.medication.frequency})
                      </p>
                    )}
                    {record.vaccination && (
                      <p className="text-sm text-gray-700 mt-2">
                        {record.vaccination.name} - Dose: {record.vaccination.dose}
                        {record.vaccination.nextDueDate && (
                          <span className="ml-2 text-yellow-600">
                            Next due: {new Date(record.vaccination.nextDueDate).toLocaleDateString()}
                          </span>
                        )}
                      </p>
                    )}
                    {record.checkup && (
                      <p className="text-sm text-gray-700 mt-2">
                        {record.checkup.type}
                        {record.checkup.nextAppointment && (
                          <span className="ml-2 text-yellow-600">
                            Next: {new Date(record.checkup.nextAppointment).toLocaleDateString()}
                          </span>
                        )}
                      </p>
                    )}
                    {record.report && (
                      <div className="mt-2">
                        <p className="text-sm text-gray-700">
                          📄 {record.report.fileName}
                        </p>
                        {/* Only show suggestions button for uploaded PDF reports, not for manually created reminders */}
                        {record.type === 'report' && record.report && (
                          <>
                            {record.report.suggestions && (
                              <button
                                onClick={() => {
                                  const modal = document.getElementById(`suggestions-modal-${record._id}`);
                                  if (modal) {
                                    (modal as HTMLElement).style.display = 'flex';
                                  }
                                }}
                                className="mt-2 text-sm text-green-600 hover:text-green-700 underline mr-3"
                              >
                                View Diet Plan & Exercise Suggestions
                              </button>
                            )}
                            <button
                              onClick={async () => {
                                if (!window.confirm('Re-analyze this medical report? This will update diet plan and exercise suggestions based on current findings.')) {
                                  return;
                                }
                                try {
                                  const response = await api.post(`/medical/${record._id}/reanalyze`);
                                  alert('✅ Report re-analyzed successfully! Diet plan and exercise suggestions have been updated.');
                                  // Refresh records to show updated suggestions
                                  await fetchRecords();
                                  // Close and reopen modal if it's open
                                  const modal = document.getElementById(`suggestions-modal-${record._id}`);
                                  if (modal && (modal as HTMLElement).style.display === 'flex') {
                                    (modal as HTMLElement).style.display = 'none';
                                    setTimeout(() => {
                                      (modal as HTMLElement).style.display = 'flex';
                                    }, 100);
                                  }
                                } catch (error: any) {
                                  const errorMsg = error.response?.data?.message || 
                                                 error.response?.data?.error || 
                                                 error.message || 
                                                 'Unknown error occurred';
                                  console.error('Re-analyze error:', error);
                                  alert('Error re-analyzing report:\n\n' + errorMsg + 
                                        (error.response?.data?.details ? '\n\nDetails: ' + error.response.data.details : ''));
                                }
                              }}
                              className="mt-2 text-sm text-blue-600 hover:text-blue-700 underline"
                            >
                              🔄 Re-analyze Report
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => deleteRecord(record._id)}
                    className="text-red-600 hover:text-red-700 text-sm"
                  >
                    Delete
                  </button>
                </div>
                {/* Suggestions Modal - Only show for uploaded PDF reports */}
                {record.type === 'report' && record.report?.suggestions && (
                  <div
                    id={`suggestions-modal-${record._id}`}
                    className="hidden fixed inset-0 bg-black bg-opacity-50 z-50 items-center justify-center p-4"
                    onClick={(e) => {
                      if (e.target === e.currentTarget) {
                        (e.currentTarget as HTMLElement).style.display = 'none';
                      }
                    }}
                  >
                    <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6">
                      <div className="flex justify-between items-center mb-4">
                        <div>
                          <h2 className="text-2xl font-bold text-gray-900">Diet Plan & Exercise Suggestions</h2>
                          <p className="text-sm text-gray-600 mt-1">Based on your medical report analysis</p>
                        </div>
                        <button
                          onClick={() => {
                            const modal = document.getElementById(`suggestions-modal-${record._id}`);
                            if (modal) {
                              (modal as HTMLElement).style.display = 'none';
                            }
                          }}
                          className="text-gray-500 hover:text-gray-700 text-2xl"
                        >
                          ×
                        </button>
                      </div>
                      
                      {/* Diet Plan */}
                      {record.report.suggestions?.dietPlan && (
                        <div className="mb-6">
                          <h3 className="text-xl font-semibold mb-4 text-green-700">🍽️ Diet Plan</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="bg-green-50 p-4 rounded-lg">
                              <h4 className="font-semibold mb-2">Breakfast</h4>
                              <p className="text-sm text-gray-700">{record.report.suggestions.dietPlan?.breakfast || 'Not specified'}</p>
                            </div>
                            <div className="bg-green-50 p-4 rounded-lg">
                              <h4 className="font-semibold mb-2">Lunch</h4>
                              <p className="text-sm text-gray-700">{record.report.suggestions.dietPlan?.lunch || 'Not specified'}</p>
                            </div>
                            <div className="bg-green-50 p-4 rounded-lg">
                              <h4 className="font-semibold mb-2">Dinner</h4>
                              <p className="text-sm text-gray-700">{record.report.suggestions.dietPlan?.dinner || 'Not specified'}</p>
                            </div>
                            <div className="bg-green-50 p-4 rounded-lg">
                              <h4 className="font-semibold mb-2">Snacks</h4>
                              <p className="text-sm text-gray-700">{record.report.suggestions.dietPlan?.snacks || 'Not specified'}</p>
                            </div>
                          </div>
                          {record.report.suggestions.dietPlan?.notes && (
                            <div className="mt-4 bg-blue-50 p-4 rounded-lg">
                              <h4 className="font-semibold mb-2">Notes</h4>
                              <p className="text-sm text-gray-700">{record.report.suggestions.dietPlan.notes}</p>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Exercise Plan */}
                      {record.report.suggestions?.exercises && record.report.suggestions.exercises.length > 0 && (
                        <div className="mb-6">
                          <h3 className="text-xl font-semibold mb-4 text-blue-700">💪 Light Exercise Recommendations</h3>
                          <div className="space-y-4">
                            {record.report.suggestions.exercises.map((exercise, idx) => (
                              <div key={idx} className="bg-blue-50 p-4 rounded-lg">
                                <div className="flex justify-between items-start mb-2">
                                  <h4 className="font-semibold text-lg">{exercise?.name || 'Exercise'}</h4>
                                  <div className="text-sm text-gray-600">
                                    <span className="mr-3">⏱️ {exercise?.duration || 'N/A'}</span>
                                    <span>📅 {exercise?.frequency || 'N/A'}</span>
                                  </div>
                                </div>
                                <p className="text-sm text-gray-700">{exercise?.description || 'No description available'}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* General Recommendations */}
                      {record.report.suggestions.generalRecommendations && (
                        <div className="bg-yellow-50 p-4 rounded-lg">
                          <h3 className="text-xl font-semibold mb-2 text-yellow-700">📋 General Recommendations</h3>
                          <p className="text-sm text-gray-700 whitespace-pre-line">{record.report.suggestions.generalRecommendations}</p>
                        </div>
                      )}

                      <div className="mt-6 flex justify-between items-center">
                        <button
                          onClick={async () => {
                            if (!window.confirm('Re-analyze this medical report? This will update diet plan and exercise suggestions based on current findings.')) {
                              return;
                            }
                            try {
                              const response = await api.post(`/medical/${record._id}/reanalyze`);
                              alert('✅ Report re-analyzed successfully! Diet plan and exercise suggestions have been updated.');
                              fetchRecords(); // Refresh records to show updated suggestions
                              // Close and reopen modal to show new suggestions
                              const modal = document.getElementById(`suggestions-modal-${record._id}`);
                              if (modal) {
                                (modal as HTMLElement).style.display = 'none';
                              }
                              setTimeout(() => {
                                if (modal) {
                                  (modal as HTMLElement).style.display = 'flex';
                                }
                              }, 500);
                            } catch (error: any) {
                              alert('Error re-analyzing report: ' + (error.response?.data?.message || error.message));
                            }
                          }}
                          className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700"
                        >
                          🔄 Re-analyze Report
                        </button>
                        <button
                          onClick={() => {
                            const modal = document.getElementById(`suggestions-modal-${record._id}`);
                            if (modal) {
                              (modal as HTMLElement).style.display = 'none';
                            }
                          }}
                          className="bg-primary-600 text-white px-6 py-2 rounded-md hover:bg-primary-700"
                        >
                          Close
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">No medical records yet. Add one to get started!</p>
        )}
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowUploadModal(false);
            }
          }}
        >
          <div className="bg-white rounded-lg max-w-2xl w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-gray-900">Upload Medical Report (PDF)</h2>
              <button
                onClick={() => setShowUploadModal(false)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>
            
            <form onSubmit={handleUpload} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select PDF File (Max 10MB)
                </label>
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={handleFileSelect}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
                />
                {selectedFile && (
                  <p className="mt-2 text-sm text-gray-600">
                    Selected: {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Report Title</label>
                <input
                  type="text"
                  required
                  value={uploadFormData.title}
                  onChange={(e) => setUploadFormData({ ...uploadFormData, title: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
                  placeholder="e.g., Blood Test Report, Lab Results"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description (Optional)</label>
                <textarea
                  value={uploadFormData.description}
                  onChange={(e) => setUploadFormData({ ...uploadFormData, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
                  rows={3}
                  placeholder="Additional notes about this report..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Report Date</label>
                  <input
                    type="date"
                    required
                    value={uploadFormData.date}
                    onChange={(e) => setUploadFormData({ ...uploadFormData, date: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Doctor Name (Optional)</label>
                  <input
                    type="text"
                    value={uploadFormData.doctor}
                    onChange={(e) => setUploadFormData({ ...uploadFormData, doctor: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
                    placeholder="Dr. Name"
                  />
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-blue-800">
                  <strong>Note:</strong> After uploading, the system will automatically analyze your report and generate personalized diet plan and light exercise recommendations based on your medical conditions and lab values.
                </p>
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowUploadModal(false);
                    setSelectedFile(null);
                  }}
                  className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                  disabled={uploading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading || !selectedFile}
                  className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 disabled:opacity-50"
                >
                  {uploading ? 'Uploading & Analyzing...' : 'Upload & Analyze'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Medical;
