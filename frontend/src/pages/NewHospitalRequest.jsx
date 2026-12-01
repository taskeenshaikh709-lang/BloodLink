import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { isActiveRequest } from '../utils/requestStatus';
import {
  Hospital,
  AlertTriangle,
  AlertCircle,
  Send,
  ArrowLeft,
  ShieldAlert
} from 'lucide-react';

export const NewHospitalRequest = () => {
  const { createRequest, institutions, requests, currentUser, showToast } = useApp();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    patient_ref: 'KEM-ICU-8820',
    blood_group: 'O-',
    component: 'Packed Red Blood Cells (PRBC)',
    quantity: 2,
    urgency: 'critical',
    required_by: 'Immediate (Within 1-2 Hours)',
    treating_department: 'Emergency Trauma & Critical Care',
    clinical_notes: 'Acute hemorrhagic shock in surgical theater. Massive transfusion standby.',
    contact_person: currentUser?.name || 'Dr. Ananya Sen (Transfusion In-Charge)',
    target_bank_ids: [] // empty means all verified banks
  });

  const [pilotTubeConfirmed, setPilotTubeConfirmed] = useState(true);
  const [duplicateWarning, setDuplicateWarning] = useState(null);
  const [formError, setFormError] = useState('');

  const verifiedBanks = institutions.filter(
    (i) => i.institution_type === 'blood_bank' && i.verification_status === 'verified'
  );

  const bloodGroups = [
    { code: 'O-', label: 'O Negative', isUniversal: true },
    { code: 'O+', label: 'O Positive', isUniversal: false },
    { code: 'A+', label: 'A Positive', isUniversal: false },
    { code: 'A-', label: 'A Negative', isUniversal: false },
    { code: 'B+', label: 'B Positive', isUniversal: false },
    { code: 'B-', label: 'B Negative', isUniversal: false },
    { code: 'AB+', label: 'AB Positive', isUniversal: false },
    { code: 'AB-', label: 'AB Negative', isUniversal: false }
  ];

  const components = [
    {
      name: 'Packed Red Blood Cells (PRBC)',
      storage: '2°C to 6°C Refrigerator',
      indication: 'Trauma, acute blood loss, severe anemia'
    },
    {
      name: 'Platelet Concentrate (RDP)',
      storage: '20°C to 24°C Agitator',
      indication: 'Dengue thrombocytopenia, acute bleeding'
    },
    {
      name: 'Single Donor Platelets (SDP)',
      storage: '20°C to 24°C Apheresis',
      indication: 'High-yield platelet refractory patients'
    },
    {
      name: 'Fresh Frozen Plasma (FFP)',
      storage: '-30°C Deep Freezer',
      indication: 'Coagulopathy, massive transfusion protocol'
    },
    {
      name: 'Cryoprecipitate',
      storage: '-30°C Frozen',
      indication: 'Fibrinogen deficiency, hemophilia'
    }
  ];

  const urgencyPresets = [
    {
      id: 'critical',
      label: 'Critical (Immediate)',
      timeline: 'Within 1 Hour',
      color: 'border-red-500 bg-red-50/60 text-red-900',
      description: 'Acute trauma, intraoperative hemorrhage, postpartum shock'
    },
    {
      id: 'high',
      label: 'High Urgency',
      timeline: 'Within 2-4 Hours',
      color: 'border-amber-500 bg-amber-50/60 text-amber-900',
      description: 'Severe thrombocytopenia, urgent surgical standby'
    },
    {
      id: 'standard',
      label: 'Standard / Elective',
      timeline: 'Within 8-12 Hours',
      color: 'border-blue-500 bg-blue-50/60 text-blue-900',
      description: 'Next morning elective list, planned buffer reserve'
    }
  ];

  const toggleBankSelection = (bankId) => {
    setFormData((prev) => {
      const exists = prev.target_bank_ids.includes(bankId);
      if (exists) {
        return { ...prev, target_bank_ids: prev.target_bank_ids.filter((id) => id !== bankId) };
      } else {
        return { ...prev, target_bank_ids: [...prev.target_bank_ids, bankId] };
      }
    });
  };

  const selectAllBanks = () => {
    setFormData((prev) => ({
      ...prev,
      target_bank_ids: verifiedBanks.map((b) => b.id)
    }));
  };

  const clearBankSelection = () => {
    setFormData((prev) => ({ ...prev, target_bank_ids: [] }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const cleanPatientRef = formData.patient_ref.trim();
    const cleanDept = formData.treating_department.trim();
    const cleanOfficer = formData.contact_person.trim();
    const qty = Number(formData.quantity);

    if (!cleanPatientRef || cleanPatientRef.length < 3) {
      setFormError('Please enter a valid patient reference or bed ID (at least 3 characters; do not enter patient names).');
      return;
    }
    if (!cleanDept) {
      setFormError('Please enter the treating department or ward.');
      return;
    }
    if (!cleanOfficer) {
      setFormError('Please enter the authorized medical officer or coordinator name.');
      return;
    }
    if (!Number.isInteger(qty) || qty < 1 || qty > 20) {
      setFormError('Units required must be a whole number between 1 and 20.');
      return;
    }
    if (!pilotTubeConfirmed) {
      setFormError('Please confirm the medical officer requisition and pilot tube checklist before submitting.');
      showToast('Please confirm pilot tube and doctor authorization checklist.', 'error');
      return;
    }

    // Check for duplicate recent active request
    const duplicate = requests.find(
      (r) =>
        r.patient_ref.toLowerCase() === cleanPatientRef.toLowerCase() &&
        r.blood_group === formData.blood_group &&
        r.component === formData.component &&
        isActiveRequest(r.status)
    );

    if (duplicate && !duplicateWarning) {
      setDuplicateWarning({
        reference: duplicate.reference_no,
        message: `An active request (${duplicate.reference_no}) is already open for Patient Ref "${cleanPatientRef}" requiring ${formData.blood_group} ${formData.component}.`
      });
      return;
    }

    const hospitalInst = institutions.find((i) => i.id === currentUser?.institution_id);
    const hospitalName = currentUser?.institution_name || hospitalInst?.name || 'Attending Hospital';
    const hospitalLocation = hospitalInst ? `${hospitalInst.suburb}, ${hospitalInst.district}` : 'Mumbai';

    const newReq = await createRequest({
      ...formData,
      patient_ref: cleanPatientRef,
      treating_department: cleanDept,
      contact_person: cleanOfficer,
      hospital_name: hospitalName,
      hospital_location: hospitalLocation
    });

    if (newReq?.id) {
      navigate(`/requests/${newReq.id}`);
    } else {
      navigate('/hospital');
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen py-8 px-4 sm:px-6 lg:px-8 animate-fade-in">
      <div className="max-w-3xl mx-auto space-y-4">
        
        {/* Back Link */}
        <button
          onClick={() => navigate('/hospital')}
          className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Hospital Queue</span>
        </button>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
          
          {/* Header */}
          <div className="border-b border-slate-100 pb-4 mb-6">
            <div className="flex items-center space-x-2 text-xs font-bold text-red-600 uppercase tracking-wider">
              <Hospital className="w-4 h-4" />
              <span>Hospital Transfusion Service</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
              Raise Emergency Blood Requisition
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Dispatches parallel emergency availability queries to verified Form 28C blood centres across Mumbai.
            </p>
          </div>

          {/* Mandatory Transfusion Protocol Notice */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-900 mb-6 flex items-start space-x-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              <strong>Clinical Transfusion Responsibility: </strong>
              The attending hospital medical team retains sole responsibility for patient ABO/Rh verification, crossmatching compatibility checks, and physician authorization. BloodLink does not guarantee availability or perform clinical triage.
            </div>
          </div>

          {/* Inline Validation Error */}
          {formError && (
            <div role="alert" className="bg-red-50 border border-red-200 rounded-xl p-3.5 text-xs text-red-700 mb-6 flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* Duplicate Requisition Warning Modal / Alert */}
          {duplicateWarning && (
            <div className="bg-red-50 border-2 border-red-300 rounded-xl p-4 text-xs text-red-950 mb-6 animate-fade-in">
              <div className="flex items-center space-x-2 font-bold text-sm text-red-800 mb-1">
                <ShieldAlert className="w-4 h-4 text-red-600" />
                <span>Duplicate Request Detected</span>
              </div>
              <p className="text-slate-700 leading-relaxed mb-3">{duplicateWarning.message}</p>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={async () => {
                    setDuplicateWarning(null);
                    const hospitalInst = institutions.find((i) => i.id === currentUser?.institution_id);
                    const newReq = await createRequest({
                      ...formData,
                      patient_ref: formData.patient_ref.trim(),
                      hospital_name: currentUser?.institution_name || hospitalInst?.name || 'Attending Hospital',
                      hospital_location: hospitalInst ? `${hospitalInst.suburb}, ${hospitalInst.district}` : 'Mumbai'
                    });
                    if (newReq?.id) navigate(`/requests/${newReq.id}`);
                  }}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg text-xs"
                >
                  Confirm &amp; Send Additional Request
                </button>
                <button
                  type="button"
                  onClick={() => setDuplicateWarning(null)}
                  className="px-3 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold rounded-lg text-xs"
                >
                  Review Details
                </button>
              </div>
            </div>
          )}

          <form onSubmit={handleFormSubmit} noValidate className="space-y-6">
            
            {/* 1. Patient Reference & Authorized Officer */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Patient Medical Record No. / Bed ID *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. KEM-ICU-8820"
                  value={formData.patient_ref}
                  onChange={(e) => setFormData({ ...formData, patient_ref: e.target.value })}
                  className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-600 font-mono font-bold"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">
                  * Clinical identifier only. Never enter patient names or government ID numbers.
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Treating Department / Service *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Emergency Trauma ICU"
                  value={formData.treating_department}
                  onChange={(e) => setFormData({ ...formData, treating_department: e.target.value })}
                  className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Authorized Medical Officer / Transfusion In-Charge *
                </label>
                <input
                  type="text"
                  required
                  value={formData.contact_person}
                  onChange={(e) => setFormData({ ...formData, contact_person: e.target.value })}
                  className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Units Required (Bags) *
                </label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  required
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-slate-300 font-bold text-slate-900"
                />
              </div>
            </div>

            {/* 2. Blood Group Selection (Visual clickable cards) */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Required Blood Group (ABO / Rh) *
              </label>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                {bloodGroups.map((bg) => {
                  const isSelected = formData.blood_group === bg.code;
                  return (
                    <button
                      key={bg.code}
                      type="button"
                      onClick={() => setFormData({ ...formData, blood_group: bg.code })}
                      className={`py-3 px-2 rounded-xl border text-center transition flex flex-col items-center justify-center ${
                        isSelected
                          ? 'border-red-600 bg-red-600 text-white font-black shadow-xs ring-2 ring-red-300'
                          : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-slate-300 font-bold'
                      }`}
                    >
                      <span className="font-mono text-base leading-none">{bg.code}</span>
                      {bg.isUniversal && (
                        <span className={`text-[8px] font-mono mt-1 uppercase ${
                          isSelected ? 'text-red-100' : 'text-red-600'
                        }`}>
                          Universal
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Component Selection */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Blood Component Required *
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {components.map((comp) => {
                  const isSelected = formData.component === comp.name;
                  return (
                    <button
                      type="button"
                      key={comp.name}
                      onClick={() => setFormData({ ...formData, component: comp.name })}
                      aria-pressed={isSelected}
                      className={`p-3 rounded-xl border text-left cursor-pointer transition flex items-start space-x-3 ${
                        isSelected
                          ? 'border-red-600 bg-red-50/50 shadow-2xs'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className={`w-4 h-4 rounded-full mt-0.5 border flex items-center justify-center flex-shrink-0 ${
                        isSelected ? 'border-red-600 bg-red-600 text-white' : 'border-slate-300'
                      }`}>
                        {isSelected && <span className="w-1.5 h-1.5 bg-white rounded-full" />}
                      </div>
                      <div className="text-xs">
                        <span className="font-bold text-slate-900 block">{comp.name}</span>
                        <span className="text-[11px] text-slate-500 block">{comp.storage}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4. Urgency Tier & Timeline */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Clinical Urgency Classification *
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {urgencyPresets.map((u) => {
                  const isSelected = formData.urgency === u.id;
                  return (
                    <button
                      type="button"
                      key={u.id}
                      onClick={() =>
                        setFormData({
                          ...formData,
                          urgency: u.id,
                          required_by: u.timeline
                        })
                      }
                      aria-pressed={isSelected}
                      className={`p-3 rounded-xl border-2 text-left cursor-pointer transition text-xs ${
                        isSelected ? `${u.color} shadow-xs font-semibold` : 'border-slate-200 bg-white hover:border-slate-300 text-slate-600'
                      }`}
                    >
                      <span className="font-bold text-slate-900 block">{u.label}</span>
                      <span className="text-xs font-mono text-slate-600 mt-0.5 block">{u.timeline}</span>
                      <span className="text-[11px] text-slate-500 mt-1 block leading-snug">{u.description}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 5. Clinical Indication Notes */}
            <div>
              <label htmlFor="hosp-clinical-notes" className="block text-xs font-semibold text-slate-700 mb-1">
                Clinical Indication & Crossmatch Notes
              </label>
              <textarea
                id="hosp-clinical-notes"
                rows="2"
                placeholder="e.g. Acute hemorrhagic shock in OT #3. Pilot tube ready for dispatch in cold pack."
                value={formData.clinical_notes}
                onChange={(e) => setFormData({ ...formData, clinical_notes: e.target.value })}
                className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-600"
              />
            </div>

            {/* 6. Target Blood Centres Selection */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-800">
                  Target Form 28C Blood Centres ({formData.target_bank_ids.length > 0 ? formData.target_bank_ids.length : `All ${verifiedBanks.length}`} Selected)
                </span>
                <div className="space-x-2 text-xs">
                  <button type="button" onClick={selectAllBanks} className="text-blue-600 hover:underline">
                    Select All
                  </button>
                  <span className="text-slate-300">|</span>
                  <button type="button" onClick={clearBankSelection} className="text-slate-500 hover:underline">
                    Broadcast Network-Wide
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                {verifiedBanks.map((bank) => {
                  const isChecked =
                    formData.target_bank_ids.length === 0 || formData.target_bank_ids.includes(bank.id);
                  return (
                    <button
                      type="button"
                      key={bank.id}
                      onClick={() => toggleBankSelection(bank.id)}
                      aria-pressed={isChecked}
                      className={`p-2.5 rounded-lg border text-xs text-left cursor-pointer flex items-center justify-between transition ${
                        isChecked ? 'bg-white border-blue-400 shadow-2xs' : 'bg-slate-100 border-slate-200 opacity-60'
                      }`}
                    >
                      <div className="truncate pr-2">
                        <span className="font-semibold block text-slate-900 truncate">{bank.name}</span>
                        <span className="text-[11px] text-slate-500">{bank.suburb}, {bank.district}</span>
                      </div>
                      <span className={`w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 ${isChecked ? 'bg-red-600 border-red-600 text-white' : 'bg-white border-slate-300'}`}>
                        {isChecked && <span className="text-[10px] font-bold">✓</span>}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 7. Checklist Confirmation */}
            <div className="p-3.5 bg-blue-50/70 border border-blue-200 rounded-xl text-xs text-blue-950 flex items-start space-x-2.5">
              <input
                type="checkbox"
                id="pilotConfirm"
                checked={pilotTubeConfirmed}
                onChange={(e) => setPilotTubeConfirmed(e.target.checked)}
                className="mt-0.5 rounded text-blue-600 focus:ring-blue-500 h-4 w-4 flex-shrink-0"
              />
              <label htmlFor="pilotConfirm" className="cursor-pointer leading-relaxed">
                <strong>Medical Officer Checklist: </strong>
                I confirm that an authorized medical doctor has signed the clinical blood requisition, and the patient’s EDTA pilot crossmatch sample tube is labeled and prepared for immediate transport upon blood centre availability confirmation.
              </label>
            </div>

            {/* Actions */}
            <div className="pt-3 flex items-center justify-end space-x-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => navigate('/hospital')}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-xl shadow-sm hover:shadow transition flex items-center space-x-2"
              >
                <Send className="w-4 h-4" />
                <span>Broadcast Emergency Requisition</span>
              </button>
            </div>

          </form>

        </div>

      </div>
    </div>
  );
};
