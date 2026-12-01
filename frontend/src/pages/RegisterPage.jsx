import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { TiltCard } from '../components/TiltCard';
import {
  Hospital,
  Building2,
  User,
  HeartHandshake,
  ShieldCheck,
  AlertCircle,
  CheckCircle,
  FileText,
  Lock,
  ArrowRight,
  Eye,
  EyeOff,
  AlertTriangle,
  Building
} from 'lucide-react';

export const RegisterPage = () => {
  const { registerUser, showToast } = useApp();
  const navigate = useNavigate();

  const [selectedRole, setSelectedRole] = useState('hospital');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    institution_name: '',
    license_number: '',
    district: 'Mumbai City',
    suburb: '',
    blood_group: 'O+'
  });

  const rolesConfig = [
    {
      id: 'public',
      title: 'Patient / Family Caregiver',
      icon: User,
      badge: 'Instant Access',
      badgeClass: 'bg-emerald-100 text-emerald-800',
      description: 'Caregivers seeking verified availability at nearby blood centres under the supervision of their attending hospital physician.',
      requiresVerification: false
    },
    {
      id: 'hospital',
      title: 'Hospital / Healthcare Institution',
      icon: Hospital,
      badge: 'Institution Review Required',
      badgeClass: 'bg-blue-100 text-blue-800',
      description: 'Authorized medical officers, ICU coordinators, and hospital transfusion service staff raising emergency requisitions for admitted patients.',
      requiresVerification: true
    },
    {
      id: 'blood_bank',
      title: 'Licensed Blood Centre / Bank',
      icon: Building2,
      badge: 'Form 28C Verification Required',
      badgeClass: 'bg-red-100 text-red-800',
      description: 'Government, municipal, or voluntary licensed blood centers with component laboratories receiving emergency dispatch requisitions.',
      requiresVerification: true
    },
    {
      id: 'donor',
      title: 'Voluntary Blood Donor (Opt-in)',
      icon: HeartHandshake,
      badge: 'Voluntary • No Commercial Rewards',
      badgeClass: 'bg-amber-100 text-amber-800',
      description: 'Citizens who voluntarily register to receive community blood shortage notifications. Not a source of guaranteed immediate blood.',
      requiresVerification: false
    }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanName = formData.name.trim();
    const cleanPhoneDigits = formData.phone.replace(/\D/g, '');

    if (!cleanName) {
      setErrorMsg('Please enter your full name or contact officer name.');
      return;
    }

    if (cleanPhoneDigits.length < 10) {
      setErrorMsg('Please enter a valid 10-digit contact phone number.');
      return;
    }

    // Password validation
    if (formData.password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setErrorMsg('Passwords do not match. Please re-enter.');
      return;
    }

    // Institutional requirements
    if ((selectedRole === 'hospital' || selectedRole === 'blood_bank')) {
      if (!formData.institution_name.trim()) {
        setErrorMsg('Legal institution name is required for institutional accounts.');
        return;
      }
      if (!formData.license_number.trim()) {
        setErrorMsg('Form 28C or clinical establishment registration number is required for institutional accounts.');
        return;
      }
    }

    // Register user via AppContext
    const createdUser = await registerUser({
      name: cleanName,
      email: formData.email,
      phone: formData.phone,
      password: formData.password,
      role: selectedRole,
      institution_name: formData.institution_name,
      license_number: formData.license_number,
      district: formData.district,
      suburb: formData.suburb
    });

    if (!createdUser) {
      setErrorMsg('An account with this email address already exists.');
      return;
    }

    if (selectedRole === 'hospital') navigate('/hospital');
    else if (selectedRole === 'blood_bank') navigate('/blood-bank');
    else if (selectedRole === 'donor') navigate('/donor');
    else navigate('/caregiver');
  };

  return (
    <div className="bg-slate-50 bg-hero-mesh min-h-screen py-12 px-4 sm:px-6 lg:px-8 animate-fade-in">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="text-center max-w-xl mx-auto">
          <Link to="/" className="inline-flex items-center space-x-2.5 mb-3">
            <div className="w-9 h-9 rounded-xl bg-red-600 flex items-center justify-center text-white font-black text-lg shadow-xs">
              BL
            </div>
            <span className="font-extrabold text-2xl text-slate-900 tracking-tight">
              BLOOD<span className="text-red-600">LINK</span>
            </span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Create an Account
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
            Select your platform role to ensure proper permissions, medical compliance, and patient data confidentiality.
          </p>
        </div>

        {/* Role Selector Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {rolesConfig.map((r) => {
            const Icon = r.icon;
            const isSelected = selectedRole === r.id;

            return (
              <TiltCard
                key={r.id}
                maxRotation={6}
                scale={isSelected ? 1.03 : 1.02}
                onClick={() => {
                  setSelectedRole(r.id);
                  setErrorMsg('');
                }}
                className={`p-4 rounded-xl border-2 transition cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'border-red-600 bg-red-50/40 dark:bg-red-950/30 shadow-xs'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                      isSelected ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-700'
                    }`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full font-mono ${r.badgeClass}`}>
                      {r.requiresVerification ? 'VERIFIED' : 'INSTANT'}
                    </span>
                  </div>

                  <h3 className="text-xs font-bold text-slate-900 mb-1">{r.title}</h3>
                  <p className="text-[11px] text-slate-500 leading-snug line-clamp-3">
                    {r.description}
                  </p>
                </div>
              </TiltCard>
            );
          })}
        </div>

        {/* Selected Role Form Container */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
          
          <div className="border-b border-slate-100 pb-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {rolesConfig.find((r) => r.id === selectedRole)?.title} Registration
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {selectedRole === 'hospital' || selectedRole === 'blood_bank'
                  ? 'Institutional accounts will be submitted for Form 28C/NABH accreditation verification.'
                  : 'Instant access for emergency blood coordination and status tracking.'}
              </p>
            </div>
            <span className={`text-xs font-bold px-3 py-1 rounded-full self-start sm:self-auto ${
              rolesConfig.find((r) => r.id === selectedRole)?.badgeClass
            }`}>
              {rolesConfig.find((r) => r.id === selectedRole)?.badge}
            </span>
          </div>

          {errorMsg && (
            <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Basic Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name / Contact Officer *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dr. Rajesh K. Sharma"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  placeholder="officer@hospital.demo.in"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Contact Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="+91 98200 12345"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  District / Operational Region *
                </label>
                <select
                  value={formData.district}
                  onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                  className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-red-500/20"
                >
                  <option value="Mumbai City">Mumbai City (Parel, Dadar, Byculla)</option>
                  <option value="Mumbai Suburban">Mumbai Suburban (Bandra, Andheri, Borivali)</option>
                  <option value="Thane">Thane Metropolitan Region</option>
                  <option value="Navi Mumbai">Navi Mumbai (Vashi, Nerul, Belapur)</option>
                </select>
              </div>
            </div>

            {/* Institutional Fields (Hospital & Blood Bank) */}
            {(selectedRole === 'hospital' || selectedRole === 'blood_bank') && (
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-4">
                <div className="flex items-center space-x-2 text-xs font-bold text-slate-900 border-b border-slate-200 pb-2">
                  <Building className="w-4 h-4 text-red-600" />
                  <span>Institutional Accreditation & Licensing Details</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Legal Institution Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={selectedRole === 'hospital' ? 'e.g. KEM Hospital & Medical College' : 'e.g. Tata Memorial Centre Blood Bank'}
                      value={formData.institution_name}
                      onChange={(e) => setFormData({ ...formData, institution_name: e.target.value })}
                      className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-red-500/20"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Form 28C / Clinical License Number *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. MH-MUM-BB-28C-1049"
                      value={formData.license_number}
                      onChange={(e) => setFormData({ ...formData, license_number: e.target.value })}
                      className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-red-500/20 font-mono"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Local Suburb / Hospital Address *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Dr. E Borges Road, Parel, Mumbai 400012"
                      value={formData.suburb}
                      onChange={(e) => setFormData({ ...formData, suburb: e.target.value })}
                      className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-red-500/20"
                    />
                  </div>
                </div>

                <div className="text-[11px] text-slate-500 flex items-start space-x-1.5 bg-white p-2.5 rounded-lg border border-slate-200">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <span>
                    Form 28C license verification is conducted by the Platform Administrator before full component requisition broadcasting is activated.
                  </span>
                </div>
              </div>
            )}

            {/* Donor Fields */}
            {selectedRole === 'donor' && (
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Blood Group (As per certified lab test)
                </label>
                <select
                  value={formData.blood_group}
                  onChange={(e) => setFormData({ ...formData, blood_group: e.target.value })}
                  className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white font-mono font-bold"
                >
                  <option value="A+">A Positive (A+)</option>
                  <option value="A-">A Negative (A-)</option>
                  <option value="B+">B Positive (B+)</option>
                  <option value="B-">B Negative (B-)</option>
                  <option value="AB+">AB Positive (AB+)</option>
                  <option value="AB-">AB Negative (AB-)</option>
                  <option value="O+">O Positive (O+)</option>
                  <option value="O-">O Negative (O-)</option>
                </select>
                <p className="text-[11px] text-slate-500 mt-2">
                  * Voluntary registration only. Your contact details remain confidential and are never shared publicly.
                </p>
              </div>
            )}

            {/* Password Credentials */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Create Password (min. 6 characters) *
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full text-xs px-3.5 py-2.5 pr-9 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Confirm Password *
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-600"
                />
              </div>
            </div>

            {/* Statutory Compliance Check */}
            <div className="bg-amber-50/70 border border-amber-200 p-3 rounded-xl text-xs text-amber-900 flex items-start space-x-2">
              <AlertTriangle className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
              <div className="text-[11px] leading-relaxed">
                By registering, you acknowledge that BloodLink is a coordination layer under the Drugs & Cosmetics Act. No blood sales, commercial broker fees, or unauthorized dispensations are permitted.
              </div>
            </div>

            {/* Form Actions */}
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-100">
              <span className="text-xs text-slate-500">
                Already registered?{' '}
                <Link to="/login" className="text-red-600 font-semibold hover:underline">
                  Sign In to Portal
                </Link>
              </span>

              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl text-xs shadow-sm hover:shadow transition flex items-center justify-center space-x-2"
              >
                <span>Create Account & Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

          </form>

        </div>

      </div>
    </div>
  );
};
