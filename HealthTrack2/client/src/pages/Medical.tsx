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
}

const Medical: React.FC = () => {
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [upcoming, setUpcoming] = useState<MedicalRecord[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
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
    if (window.confirm('Are you sure you want to delete this record?')) {
      try {
        await api.delete(`/medical/${id}`);
        fetchRecords();
      } catch (error) {
        console.error('Error deleting record:', error);
      }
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
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-primary-600 text-white px-6 py-2 rounded-md hover:bg-primary-700"
        >
          {showForm ? 'Cancel' : '+ New Record'}
        </button>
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
        <h2 className="text-xl font-semibold mb-4">All Records</h2>
        {records.length > 0 ? (
          <div className="space-y-4">
            {records.map((record) => (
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
                  </div>
                  <button
                    onClick={() => deleteRecord(record._id)}
                    className="text-red-600 hover:text-red-700 text-sm"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">No medical records yet. Add one to get started!</p>
        )}
      </div>
    </div>
  );
};

export default Medical;
