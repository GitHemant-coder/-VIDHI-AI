import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  FileText, 
  ShieldAlert, 
  ArrowLeft, 
  ArrowRight, 
  X,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Info
} from 'lucide-react';

const MAHARASHTRA_POLICE_UNITS = [
  { name: "Mumbai Police Commissionerate", type: "City Commissionerate", url: "https://mumbaipolice.gov.in/", verifiedDirect: true, note: "Official City Police Portal & Lost/Found services" },
  { name: "Pune City Police Commissionerate", type: "City Commissionerate", url: "https://punepolice.gov.in/", verifiedDirect: true, note: "Official City Police Portal" },
  { name: "Thane City Police Commissionerate", type: "City Commissionerate", url: "https://thanepolice.gov.in/", verifiedDirect: true, note: "Official City Police Portal" },
  { name: "Navi Mumbai Police Commissionerate", type: "City Commissionerate", url: "https://navimumbaipolice.gov.in/", verifiedDirect: true, note: "Official City Police Portal" },
  { name: "Nagpur City Police Commissionerate", type: "City Commissionerate", url: "https://nagpurpolice.gov.in/", verifiedDirect: true, note: "Official City Police Portal" },
  { name: "Pimpri Chinchwad Police Commissionerate", type: "City Commissionerate", url: "https://pcpc.gov.in/", verifiedDirect: true, note: "Official City Police Portal" },
  { name: "Nashik City Police Commissionerate", type: "City Commissionerate", url: "https://nashikcitypolice.gov.in/", verifiedDirect: true, note: "Official City Police Portal" },
  { name: "Chhatrapati Sambhajinagar (Aurangabad) Police", type: "City Commissionerate", url: "https://aurangabadcitypolice.gov.in/", verifiedDirect: true, note: "Official City Police Portal" },
  { name: "Solapur City Police Commissionerate", type: "City Commissionerate", url: "https://solapurcitypolice.gov.in/", verifiedDirect: true, note: "Official City Police Portal" },
  { name: "Amravati City Police Commissionerate", type: "City Commissionerate", url: "https://amravaticitypolice.gov.in/", verifiedDirect: true, note: "Official City Police Portal" },
  { name: "Mira-Bhayandar Vasai-Virar (MBVV) Police", type: "City Commissionerate", url: "https://mbvvpolice.gov.in/", verifiedDirect: true, note: "Official City Police Portal" },
  { name: "All District Police Units (Rural / SP Jurisdictions)", type: "District SP / Rural", url: "https://citizen.mahapolice.gov.in/", verifiedDirect: false, note: "Accessed via central Maharashtra Citizen Portal (Pune Rural, Thane Rural, Kolhapur, Satara, Sangli, Raigad, Palghar, Ratnagiri, Sindhudurg, Ahmednagar, Jalgaon, Dhule, Nandurbar, Jalna, Beed, Parbhani, Hingoli, Nanded, Latur, Dharashiv, Buldhana, Akola, Washim, Yavatmal, Wardha, Bhandara, Gondia, Chandrapur, Gadchiroli, GRP Maharashtra)" }
];

const renderPoliceUnitSection = (searchTerm, setSearchTerm) => {
  const filtered = MAHARASHTRA_POLICE_UNITS.filter(u => 
    u.name.toLowerCase().includes((searchTerm || '').toLowerCase()) ||
    u.note.toLowerCase().includes((searchTerm || '').toLowerCase()) ||
    u.type.toLowerCase().includes((searchTerm || '').toLowerCase())
  );

  return (
    <div className="space-y-3 pt-2">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
          <Info className="w-4 h-4 text-amber-400" />
          Choose / Find Your Police Unit (Maharashtra)
        </h4>
        <span className="text-[10px] font-mono text-legal-ivory/50">Official Directory</span>
      </div>

      <p className="text-xs text-legal-ivory/70">
        Maharashtra Police consists of City Police Commissionerates and District (SP/Rural) Police Units. Choose your unit below:
      </p>

      <div className="relative">
        <input
          type="text"
          placeholder="Search police unit (e.g. Pune, Mumbai, Thane, Kolhapur, Nagpur)..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-black/40 border border-white/15 rounded-lg px-3 py-2 text-xs text-legal-ivory placeholder-legal-ivory/40 focus:outline-none focus:border-amber-400/50"
        />
      </div>

      <div className="max-h-48 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
        {filtered.map((unit, idx) => (
          <div key={idx} className="p-3 rounded-lg bg-white/5 border border-white/10 hover:border-amber-500/30 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-semibold text-legal-ivory">{unit.name}</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20">
                  {unit.type}
                </span>
              </div>
              <p className="text-[11px] text-legal-ivory/60 mt-0.5">{unit.note}</p>
            </div>
            
            <a
              href={unit.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded bg-amber-400/10 hover:bg-amber-400/20 text-amber-300 border border-amber-400/30 transition-colors shrink-0"
            >
              <span>{unit.verifiedDirect ? "Open Police Portal" : "Open Citizen Portal"}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        ))}
      </div>
    </div>
  );
};

const getGuideSteps = (searchTerm, setSearchTerm, onJumpToStep) => [
  {
    id: 1,
    title: "Identify Your Incident",
    content: (
      <div className="space-y-4">
        <p className="text-sm text-legal-ivory/90">
          Clearly identify what happened, when it happened, and where it happened. Keep the description factual and chronological.
        </p>
        <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
          <p className="text-xs font-semibold text-amber-300">Examples:</p>
          <ul className="list-disc pl-5 text-sm text-legal-ivory/80 space-y-1">
            <li>Theft</li>
            <li>Assault</li>
            <li>Fraud</li>
            <li>Property-related offence</li>
            <li>Other criminal incident</li>
          </ul>
        </div>
        <p className="text-xs text-legal-ivory/60 italic">
          Do not determine guilt or automatically classify an allegation as a proven offence.
        </p>
      </div>
    )
  },
  {
    id: 2,
    title: "Choose the Appropriate Official Portal",
    content: (
      <div className="space-y-4">
        <p className="text-sm text-legal-ivory/90">
          Online police services are provided through official state police citizen portals and other government portals. Do not use unofficial third-party portals.
        </p>

        {/* Official vs Unit Distinction Box */}
        <div className="p-4 rounded-xl bg-[#0B1220] border border-amber-500/30 space-y-3">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-400" />
            <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider">Official Portal Architecture</h4>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-2.5 rounded-lg bg-black/40 border border-white/10">
              <span className="font-semibold text-amber-200 block mb-1">Official Maharashtra Citizen Portal</span>
              <p className="text-legal-ivory/70">Central statewide portal for filing e-Complaints across all police jurisdictions in Maharashtra.</p>
            </div>
            <div className="p-2.5 rounded-lg bg-black/40 border border-white/10">
              <span className="font-semibold text-amber-200 block mb-1">Police-Unit-Specific Online Services</span>
              <p className="text-legal-ivory/70">Individual city commissionerates (e.g. Mumbai, Pune) offering direct local citizen services & lost/found reports.</p>
            </div>
          </div>
        </div>

        {/* Primary Maharashtra Citizen Portal Link */}
        <div className="flex flex-col gap-3">
          <a 
            href="https://citizen.mahapolice.gov.in/" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center justify-between p-4 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/40 transition-colors group shadow-lg"
          >
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-amber-300">Open Maharashtra Police Citizen Portal</span>
                <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-200 border border-amber-400/30">Primary Entry</span>
              </div>
              <span className="text-xs text-amber-300/70 mt-0.5">https://citizen.mahapolice.gov.in/</span>
            </div>
            <ExternalLink className="w-5 h-5 text-amber-400 group-hover:scale-110 transition-transform" />
          </a>
          
          <a 
            href="https://digitalpolice.gov.in/DigitalPolice/portal" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center justify-between p-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors group"
          >
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-legal-ivory">Digital Police / State Citizen Portals</span>
              <span className="text-xs text-legal-ivory/60">Official Ministry of Home Affairs Digital Police Portal</span>
            </div>
            <ExternalLink className="w-4 h-4 text-legal-ivory/60 group-hover:scale-110 transition-transform" />
          </a>
        </div>

        {/* Police Unit Section */}
        {renderPoliceUnitSection(searchTerm, setSearchTerm)}

        {/* Explicit Warning */}
        <div className="p-3.5 rounded-xl bg-red-950/25 border border-red-500/30 text-xs text-red-200 flex gap-2.5 items-start">
          <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Notice:</strong> Online complaint availability and procedure may vary by police unit and type of incident. For serious/cognizable offences, follow the official instructions and contact the appropriate police station when required.
          </p>
        </div>
      </div>
    )
  },
  {
    id: 3,
    title: "Register or Sign In",
    content: (
      <div className="space-y-4">
        <p className="text-sm text-legal-ivory/90">
          If the portal requires citizen registration, create an account using the information requested by the official portal. If you already have an account, sign in.
        </p>
        <p className="text-xs text-legal-ivory/60 italic">
          VIDHI does not collect or transmit this information.
        </p>
      </div>
    )
  },
  {
    id: 4,
    title: "Open the Online Complaint / E-Complaint Service",
    content: (
      <div className="space-y-4">
        <p className="text-sm text-legal-ivory/90">
          Look for the E-Complaint / Online Complaint service on the official citizen portal.
        </p>

        {/* Clear Step-by-Step Pathway */}
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-3">
          <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-amber-400" />
            Official Portal Navigation Path
          </h4>
          <p className="text-xs text-legal-ivory/80">
            After opening the official portal:
          </p>
          <div className="flex items-center gap-2 flex-wrap text-xs font-medium">
            <span className="px-3 py-1.5 rounded-lg bg-black/60 border border-amber-400/30 text-amber-200">
              1. Login / Register
            </span>
            <span className="text-amber-400">→</span>
            <span className="px-3 py-1.5 rounded-lg bg-black/60 border border-amber-400/30 text-amber-200">
              2. Online Services
            </span>
            <span className="text-amber-400">→</span>
            <span className="px-3 py-1.5 rounded-lg bg-amber-500/20 border border-amber-400/60 text-amber-300 font-bold">
              3. E-Complaint
            </span>
          </div>
          <p className="text-[11px] text-legal-ivory/60 italic">
            Do not guess where to go: follow this 3-step navigation on <a href="https://citizen.mahapolice.gov.in/" target="_blank" rel="noopener noreferrer" className="text-amber-400 underline">citizen.mahapolice.gov.in</a>.
          </p>
        </div>

        <p className="text-xs text-legal-ivory/70">
          For Maharashtra, the Citizen Portal provides an E-Complaint facility across all districts and police stations. Select your relevant police unit and police station when submitting.
        </p>

        {/* Police Unit Section in Step 4 as well */}
        {renderPoliceUnitSection(searchTerm, setSearchTerm)}

        {/* Warning */}
        <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-200">
          <strong>Jurisdiction Note:</strong> Select the police station under whose jurisdiction the incident occurred.
        </div>
      </div>
    )
  },
  {
    id: 5,
    title: "Enter Your Information",
    content: (
      <div className="space-y-4">
        <p className="text-sm text-legal-ivory/90">
          The portal may request complainant/contact information and incident information.
        </p>
        <div className="p-4 rounded-xl bg-white/5 border border-white/10">
          <p className="text-xs font-semibold text-amber-300 mb-2">Possible information may include:</p>
          <ul className="list-disc pl-5 text-sm text-legal-ivory/80 space-y-1">
            <li>Name</li>
            <li>Contact number</li>
            <li>Email</li>
            <li>Address</li>
            <li>Police station</li>
            <li>Incident details</li>
          </ul>
        </div>
      </div>
    )
  },
  {
    id: 6,
    title: "Describe the Incident",
    content: (
      <div className="space-y-4">
        <p className="text-sm text-legal-ivory/90">
          Write only facts known to you. Clearly distinguish what you personally observed from what someone else told you.
        </p>
        <div className="p-4 rounded-xl bg-white/5 border border-white/10">
          <p className="text-xs font-semibold text-amber-300 mb-2">Structure your description:</p>
          <ol className="list-decimal pl-5 text-sm text-legal-ivory/80 space-y-1">
            <li>What happened?</li>
            <li>When did it happen?</li>
            <li>Where did it happen?</li>
            <li>Who was involved?</li>
            <li>What property/evidence is involved?</li>
            <li>Who witnessed it?</li>
            <li>What happened immediately afterward?</li>
          </ol>
        </div>
      </div>
    )
  },
  {
    id: 7,
    title: "Upload Supporting Evidence",
    content: (
      <div className="space-y-4">
        <p className="text-sm text-legal-ivory/90">
          Where supported by the portal, you may attach relevant documents or evidence. Follow the portal's current file type and size requirements.
        </p>
        <div className="p-4 rounded-xl bg-white/5 border border-white/10">
          <p className="text-xs font-semibold text-amber-300 mb-2">Examples:</p>
          <ul className="list-disc pl-5 text-sm text-legal-ivory/80 space-y-1 flex flex-wrap gap-x-8">
            <li>Photographs</li>
            <li>Videos</li>
            <li>Payment receipts</li>
            <li>Screenshots</li>
            <li>Documents</li>
            <li>Other relevant records</li>
          </ul>
        </div>
      </div>
    )
  },
  {
    id: 8,
    title: "Review Everything Carefully",
    content: (
      <div className="space-y-4">
        <p className="text-sm text-legal-ivory/90">
          Review your submission carefully before completing the process.
        </p>
        <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
          {[
            "Name/contact information is correct",
            "Date/time is correct",
            "Location is correct",
            "Incident description is factual",
            "No important detail has been intentionally omitted",
            "No allegation is presented as proven fact",
            "Attachments are correct",
            "Contact information is reachable"
          ].map((item, i) => (
            <div key={i} className="flex items-start gap-2">
              <div className="w-4 h-4 border border-legal-ivory/40 rounded mt-0.5 flex-shrink-0" />
              <span className="text-sm text-legal-ivory/80">{item}</span>
            </div>
          ))}
        </div>
      </div>
    )
  },
  {
    id: 9,
    title: "Submit the Complaint",
    content: (
      <div className="space-y-4">
        <p className="text-sm text-legal-ivory/90">
          Submit the form through the official portal after reviewing it.
        </p>
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 flex gap-3 text-amber-200 text-sm">
          <AlertTriangle className="w-5 h-5 flex-shrink-0" />
          <p>
            <strong>Important distinction:</strong> Submitting an online complaint does not necessarily mean that an FIR has already been registered.
          </p>
        </div>
      </div>
    )
  },
  {
    id: 10,
    title: "Save Your Acknowledgement",
    content: (
      <div className="space-y-4">
        <p className="text-sm text-legal-ivory/90">
          After submission, save all confirmation details for future reference:
        </p>
        <ul className="list-disc pl-5 text-sm text-legal-ivory/80 space-y-1">
          <li>Acknowledgement / Reference number</li>
          <li>Confirmation message</li>
          <li>Submitted complaint copy</li>
          <li>Email / SMS confirmation</li>
          <li>Screenshots if useful</li>
        </ul>
      </div>
    )
  },
  {
    id: 11,
    title: "What Happens After Submission?",
    content: (
      <div className="space-y-4">
        <p className="text-sm text-legal-ivory/90">
          Police may review the submitted information and may contact you for clarification, verification, signature, documents, or further information.
        </p>
        <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/30 space-y-3">
          <h4 className="text-sm font-semibold text-emerald-400 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> Maharashtra e-Complaint / e-FIR
          </h4>
          <p className="text-xs text-emerald-100/80 leading-relaxed">
            Under Maharashtra Police's published guidance regarding electronic complaints under BNSS Section 173, citizens can submit complaints electronically through the Citizen Portal. The published notice states that an e-FIR is registered by the police official after the complainant's signature within three days.
          </p>
          <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400/60 block">
            Based on Maharashtra Police official guidance
          </span>
        </div>
      </div>
    )
  },
  {
    id: 12,
    title: "Track / Follow Up",
    content: (
      <div className="space-y-4">
        <p className="text-sm text-legal-ivory/90">
          If the official portal provides complaint-status tracking, use your reference number to check the status.
        </p>
        <p className="text-xs text-legal-ivory/70">
          For example, the Maharashtra Citizen Portal documentation includes an E-Complaint status search facility.
        </p>
      </div>
    )
  },
  {
    id: 13,
    title: "If You Cannot File Online",
    content: (
      <div className="space-y-4">
        <p className="text-sm text-legal-ivory/90">
          If you are unable to use the online portal, consider these alternatives:
        </p>
        <ul className="list-disc pl-5 text-sm text-legal-ivory/80 space-y-2">
          <li>Visit or contact the appropriate police station in person.</li>
          <li>Contact emergency services (e.g., 112) when there is an immediate danger.</li>
          <li>Use the appropriate official cybercrime reporting channel for cybercrime cases (cybercrime.gov.in).</li>
        </ul>
      </div>
    )
  }
];

export const EFIRAssistantModal = ({ isOpen, onClose }) => {
  const { t } = useTranslation();
  const [currentStep, setCurrentStep] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');

  // Reset to step 1 when reopened
  useEffect(() => {
    if (isOpen) {
      setCurrentStep(1);
      setSearchTerm('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const guideSteps = getGuideSteps(searchTerm, setSearchTerm, setCurrentStep);

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 sm:p-6 md:p-8 bg-black/80 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="relative w-full vidhi-modal-shell frosted-panel min-h-[600px] max-h-[90vh] flex flex-col rounded-2xl border border-amber-500/25 shadow-2xl overflow-hidden min-w-0">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-gradient-to-r from-amber-950/30 via-transparent to-transparent">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-legal-gold">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-serif font-bold text-legal-ivory uppercase tracking-widest">{t('efir.title')}</h2>
                <span className="text-[10px] font-mono tracking-widest uppercase px-2 py-0.5 rounded bg-amber-400/10 text-legal-gold border border-amber-400/20">
                  {t('efir.badge')}
                </span>
              </div>
              <p className="text-xs text-legal-ivory/60">
                {t('efir.subtitle')}
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-lg text-legal-ivory/60 hover:text-legal-ivory hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Disclaimer Banner */}
        <div className="px-6 py-3 bg-amber-500/10 border-b border-amber-500/20 flex items-start gap-3 text-xs text-amber-200">
          <ShieldAlert className="w-4 h-4 text-legal-gold flex-shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Disclaimer:</strong> VIDHI provides informational guidance only. Online complaint/FIR procedures vary by state, police portal, and type of incident. Always verify the current instructions on the official police portal.
          </p>
        </div>

        <div className="flex flex-1 overflow-hidden flex-col md:flex-row">
          
          {/* Sidebar / Vertical Stepper */}
          <div className="md:w-64 border-r border-white/10 bg-white/5 overflow-y-auto p-4 hidden md:block">
            <div className="space-y-1 relative">
              {/* Stepper Line */}
              <div className="absolute left-[15px] top-4 bottom-4 w-0.5 bg-white/10" />
              
              {guideSteps.map((step) => {
                const isActive = step.id === currentStep;
                const isPast = step.id < currentStep;
                
                return (
                  <button
                    key={step.id}
                    onClick={() => setCurrentStep(step.id)}
                    className="w-full relative flex items-center gap-3 p-2 rounded-lg text-left transition-colors group"
                  >
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 z-10 transition-colors ${
                      isActive ? 'bg-amber-400 text-black shadow-[0_0_10px_rgba(251,191,36,0.5)]' : 
                      isPast ? 'bg-amber-400/20 text-amber-400 border border-amber-400/30' : 
                      'bg-black text-legal-ivory/40 border border-white/10 group-hover:border-white/30'
                    }`}>
                      {step.id}
                    </div>
                    <span className={`text-xs font-medium ${
                      isActive ? 'text-amber-400' : 
                      isPast ? 'text-legal-ivory/80' : 
                      'text-legal-ivory/40'
                    }`}>
                      {step.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mobile Stepper Header */}
          <div className="md:hidden flex items-center justify-between p-4 border-b border-white/10 bg-white/5">
            <span className="text-xs font-medium text-amber-400">Step {currentStep} of {guideSteps.length}</span>
            <select 
              className="bg-black border border-white/20 text-xs text-legal-ivory rounded px-2 py-1 outline-none max-w-[200px]"
              value={currentStep}
              onChange={(e) => setCurrentStep(Number(e.target.value))}
            >
              {guideSteps.map(s => (
                <option key={s.id} value={s.id}>{s.id}. {s.title}</option>
              ))}
            </select>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 flex flex-col overflow-y-auto">
            
            <div className="flex-1 p-6 space-y-8">
              
              {/* Special Before You Start Card (Only on Step 1) */}
              {currentStep === 1 && (
                <div className="p-5 rounded-xl bg-[#231F1A] border border-amber-500/30 space-y-4">
                  <h3 className="text-sm font-bold text-legal-gold uppercase tracking-wider flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5" />
                    Before You Start
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-legal-ivory/80">
                    <div className="flex items-center gap-2">✓ What happened</div>
                    <div className="flex items-center gap-2">✓ Date and approximate time</div>
                    <div className="flex items-center gap-2">✓ Place of incident</div>
                    <div className="flex items-center gap-2">✓ Description of the incident</div>
                    <div className="flex items-center gap-2">✓ Names/details involved (if known)</div>
                    <div className="flex items-center gap-2">✓ Available evidence</div>
                    <div className="flex items-center gap-2">✓ Witness information</div>
                    <div className="flex items-center gap-2">✓ Your contact details</div>
                    <div className="flex items-center gap-2">✓ Relevant documents</div>
                  </div>
                  <div className="mt-3 p-3 rounded bg-amber-500/10 border border-amber-500/20 text-xs text-amber-200">
                    <strong>Important note:</strong> Do not guess or invent information. If you do not know a detail, state that it is unknown.
                  </div>
                </div>
              )}

              {/* Current Step Content */}
              <div className="space-y-4">
                <div className="flex flex-col">
                  <span className="text-[10px] font-mono text-amber-500/60 uppercase tracking-widest mb-1">Step {currentStep}</span>
                  <h2 className="text-xl font-serif font-bold text-legal-ivory">
                    {guideSteps[currentStep - 1].title}
                  </h2>
                </div>
                <div className="mt-4">
                  {guideSteps[currentStep - 1].content}
                </div>
              </div>

              {/* Special Important Difference Card (Only on Step 9) */}
              {currentStep === 9 && (
                <div className="p-5 rounded-xl bg-red-950/20 border border-red-500/30 space-y-3">
                  <h3 className="text-sm font-bold text-red-400 uppercase tracking-wider flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5" />
                    Online Complaint ≠ Automatically Registered FIR
                  </h3>
                  <p className="text-sm text-legal-ivory/80 leading-relaxed">
                    An online complaint is information submitted through an electronic channel. Whether an FIR is registered depends on the applicable law, facts of the case, and police processing.
                  </p>
                  <p className="text-xs text-legal-ivory/60 italic">
                    For Maharashtra, reference BNSS Section 173 and Maharashtra Police's official e-complaint guidance.
                  </p>
                </div>
              )}
            </div>

            {/* Navigation Buttons Footer */}
            <div className="p-6 border-t border-white/10 bg-black/20 flex flex-col gap-4 mt-auto">
              <div className="flex items-center justify-between">
                <button
                  onClick={() => setCurrentStep(prev => Math.max(1, prev - 1))}
                  disabled={currentStep === 1}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-white/5 text-legal-ivory text-sm font-medium flex items-center gap-2 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{t('efir.prevStep')}</span>
                </button>
                
                <div className="text-xs text-legal-ivory/50 font-mono hidden sm:block">
                  {t('efir.stepOf', { current: currentStep, total: guideSteps.length })}
                </div>

                {currentStep < guideSteps.length ? (
                  <button
                    onClick={() => setCurrentStep(prev => Math.min(guideSteps.length, prev + 1))}
                    className="px-6 py-2 rounded-xl bg-amber-400/10 hover:bg-amber-400/20 border border-amber-400/30 text-amber-300 text-sm font-medium flex items-center gap-2 transition-colors"
                  >
                    <span>{t('efir.nextStep')}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    onClick={onClose}
                    className="px-6 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black text-sm font-bold flex items-center gap-2 transition-all shadow-lg"
                  >
                    <span>Finish</span>
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

          </div>
        </div>

        {/* Global Footer Area - Always Visible */}
        <div className="border-t border-white/10 bg-[#06080D] p-6 space-y-6 shrink-0">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* What Vidhi Can Help With */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-legal-gold uppercase tracking-wider flex items-center gap-2">
                <Info className="w-4 h-4" /> How VIDHI Can Help
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-[10px] font-bold text-emerald-400 mb-1 uppercase tracking-wide">VIDHI can help you:</p>
                  <ul className="text-xs text-legal-ivory/70 space-y-1">
                    <li>• Understand needed information</li>
                    <li>• Explain legal terms simply</li>
                    <li>• Understand BNS/BNSS provisions</li>
                    <li>• Explain complaint vs FIR</li>
                    <li>• Prepare a checklist</li>
                    <li>• Point to official portals</li>
                  </ul>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-red-400 mb-1 uppercase tracking-wide">VIDHI does NOT:</p>
                  <ul className="text-xs text-legal-ivory/70 space-y-1">
                    <li>• File an FIR for you</li>
                    <li>• Submit info to police</li>
                    <li>• Guarantee FIR registration</li>
                    <li>• Decide if someone is guilty</li>
                    <li>• Replace official instructions</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Official Sources */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> Official Government / Police Sources
              </h4>
              <div className="flex flex-col gap-2 text-xs">
                <a href="https://citizen.mahapolice.gov.in/" target="_blank" rel="noopener noreferrer" className="flex justify-between items-center p-2 rounded bg-white/5 hover:bg-white/10 transition-colors">
                  <span className="text-legal-ivory font-medium">Maharashtra Police Citizen Portal (citizen.mahapolice.gov.in)</span>
                  <ExternalLink className="w-3.5 h-3.5 text-legal-ivory/50" />
                </a>
                <a href="https://www.mahapolice.gov.in/" target="_blank" rel="noopener noreferrer" className="flex justify-between items-center p-2 rounded bg-white/5 hover:bg-white/10 transition-colors">
                  <span className="text-legal-ivory">Maharashtra Police State Portal (mahapolice.gov.in)</span>
                  <ExternalLink className="w-3.5 h-3.5 text-legal-ivory/50" />
                </a>
                <a href="https://digitalpolice.gov.in/DigitalPolice/portal" target="_blank" rel="noopener noreferrer" className="flex justify-between items-center p-2 rounded bg-white/5 hover:bg-white/10 transition-colors">
                  <span className="text-legal-ivory">Digital Police / State Citizen Portals (digitalpolice.gov.in)</span>
                  <ExternalLink className="w-3.5 h-3.5 text-legal-ivory/50" />
                </a>
                <a href="https://cybercrime.gov.in/" target="_blank" rel="noopener noreferrer" className="flex justify-between items-center p-2 rounded bg-white/5 hover:bg-white/10 transition-colors">
                  <span className="text-legal-ivory">National Cyber Crime Reporting Portal (cybercrime.gov.in)</span>
                  <ExternalLink className="w-3.5 h-3.5 text-legal-ivory/50" />
                </a>
              </div>
            </div>

          </div>

          {/* Bottom Action Row with Updated Requested UI Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-between pt-4 border-t border-white/5 gap-4">
            <span className="text-sm font-semibold text-legal-ivory">Direct Official Portal Actions:</span>
            <div className="flex flex-wrap items-center gap-2">
              <a 
                href="https://citizen.mahapolice.gov.in/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
              >
                <span>Open Maharashtra Citizen Portal</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button 
                onClick={() => {
                  setCurrentStep(2);
                }}
                className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-legal-ivory text-xs font-medium flex items-center gap-1.5 transition-colors"
              >
                <span>Find My Police Unit</span>
              </button>
              <button 
                onClick={() => {
                  setCurrentStep(4);
                }}
                className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-legal-ivory text-xs font-medium flex items-center gap-1.5 transition-colors"
              >
                <span>View E-Complaint Steps</span>
              </button>
              <button 
                onClick={onClose}
                className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-legal-ivory/70 hover:text-legal-ivory text-xs font-medium flex items-center gap-1.5 transition-colors"
              >
                Back to VIDHI
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
