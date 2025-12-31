import React, { useState, useEffect } from 'react';
import {
    ChevronRight,
    ChevronLeft,
    Check,
    MapPin,
    Calendar,
    DollarSign,
    Music,
    User,
    Briefcase,
    Sparkles,
    Clock,
    Layout,
    Type,
    AlignLeft,
    Save,
    Eye
} from 'lucide-react';

// --- Components ---

const StepIndicator = ({ currentStep, steps, completedSteps }) => {
    return (
        <div className="w-full lg:w-64 flex-shrink-0 lg:border-r border-zinc-800 lg:pr-8 mb-8 lg:mb-0">
            <h2 className="text-xl font-bold text-white mb-6 hidden lg:block">Create Gig</h2>
            <div className="flex lg:flex-col justify-between lg:justify-start lg:space-y-6 overflow-x-auto lg:overflow-visible pb-4 lg:pb-0">
                {steps.map((step, index) => {
                    const isActive = currentStep === index + 1;
                    const isCompleted = completedSteps.includes(index + 1);

                    return (
                        <div key={index} className="flex items-center min-w-max lg:min-w-0 mr-6 lg:mr-0 group cursor-default">
                            <div
                                className={`
                  w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-300
                  ${isActive ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30 scale-110' :
                                        isCompleted ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                                            'bg-zinc-800 text-zinc-500 border border-zinc-700'}
                `}
                            >
                                {isCompleted ? <Check size={16} /> : index + 1}
                            </div>
                            <div className="ml-3 hidden sm:block">
                                <p className={`text-sm font-medium transition-colors ${isActive ? 'text-white' : isCompleted ? 'text-zinc-300' : 'text-zinc-500'}`}>
                                    {step.title}
                                </p>
                                <p className="text-xs text-zinc-500 mt-0.5">{step.subtitle}</p>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

const InputGroup = ({ label, children, required, subtitle }) => (
    <div className="mb-6 space-y-2">
        <div className="flex justify-between items-baseline">
            <label className="block text-sm font-medium text-zinc-300">
                {label} {required && <span className="text-rose-500">*</span>}
            </label>
            {subtitle && <span className="text-xs text-zinc-500">{subtitle}</span>}
        </div>
        {children}
    </div>
);

const TextInput = ({ placeholder, value, onChange, icon: Icon, type = "text" }) => (
    <div className="relative group">
        {Icon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-indigo-400 transition-colors">
                <Icon size={18} />
            </div>
        )}
        <input
            type={type}
            className={`w-full bg-zinc-900/50 border border-zinc-700 rounded-xl py-3 ${Icon ? 'pl-10' : 'pl-4'} pr-4 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all`}
            placeholder={placeholder}
            value={value}
            onChange={onChange}
        />
    </div>
);

const SelectInput = ({ options, value, onChange, icon: Icon }) => (
    <div className="relative group">
        {Icon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-indigo-400 transition-colors">
                <Icon size={18} />
            </div>
        )}
        <select
            value={value}
            onChange={onChange}
            className={`w-full bg-zinc-900/50 border border-zinc-700 rounded-xl py-3 ${Icon ? 'pl-10' : 'pl-4'} pr-4 text-zinc-100 appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all`}
        >
            {options.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
        </select>
        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-500">
            <ChevronRight className="rotate-90" size={16} />
        </div>
    </div>
);

const TextArea = ({ placeholder, value, onChange, rows = 4 }) => (
    <textarea
        className="w-full bg-zinc-900/50 border border-zinc-700 rounded-xl py-3 px-4 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all resize-none"
        placeholder={placeholder}
        rows={rows}
        value={value}
        onChange={onChange}
    />
);

const Chip = ({ label, selected, onClick }) => (
    <button
        type="button"
        onClick={onClick}
        className={`
      px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 border
      ${selected
                ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-500/25'
                : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200'}
    `}
    >
        {label}
    </button>
);

// --- Main App Component ---

export default function GigCreator() {
    const [currentStep, setCurrentStep] = useState(1);
    const [completedSteps, setCompletedSteps] = useState([]);
    const [isAnimating, setIsAnimating] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        title: 'Lead Dancer for Major Music Video',
        gigType: 'performance',
        category: 'music_video',
        tags: 'hip-hop, commercial, lead role',

        artistType: 'dancer',
        skills: 'Popping, Locking, Improvisation',
        gender: 'any',
        minHeight: '172',
        maxHeight: '188',

        compType: 'project',
        amount: '5000',
        city: 'Los Angeles',
        venue: 'Starlight Studios',
        address: '123 Fake Street, Hollywood',
        startDate: '2025-12-27',
        endDate: '2026-01-03',

        description: 'Seeking a highly skilled and charismatic lead dancer for a music video for a major recording artist. Must have experience with commercial hip-hop and be able to learn choreography quickly.',
        requirements: 'Please submit a 1-2 minute dance reel showcasing your commercial work.',
        benefits: 'Catering provided, Travel stipend',

        maxApplicants: '100',
        deadline: '',
        urgent: true,
        featured: false
    });

    const steps = [
        { title: "Core Details", subtitle: "What are you casting?" },
        { title: "The Talent", subtitle: "Who are you looking for?" },
        { title: "Logistics", subtitle: "Where, When & How Much" },
        { title: "The Pitch", subtitle: "Sell the opportunity" },
        { title: "Finalize", subtitle: "Review & Publish" },
    ];

    const handleNext = () => {
        setIsAnimating(true);
        setCompletedSteps(prev => [...new Set([...prev, currentStep])]);
        setTimeout(() => {
            setCurrentStep(prev => Math.min(prev + 1, steps.length));
            setIsAnimating(false);
        }, 300);
    };

    const handleBack = () => {
        setIsAnimating(true);
        setTimeout(() => {
            setCurrentStep(prev => Math.max(prev - 1, 1));
            setIsAnimating(false);
        }, 300);
    };

    const updateField = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    // --- Step Content Renderers ---

    const renderStep1 = () => (
        <div className="space-y-6 animate-fadeIn">
            <div className="bg-gradient-to-r from-indigo-500/10 to-purple-500/10 p-6 rounded-2xl border border-indigo-500/20 mb-8">
                <h3 className="text-indigo-300 font-semibold mb-2 flex items-center gap-2">
                    <Sparkles size={18} /> Pro Tip
                </h3>
                <p className="text-zinc-400 text-sm">
                    Specific titles attract 40% more qualified applicants. Instead of "Dancer needed", try "Hip-Hop Dancer for Music Video".
                </p>
            </div>

            <InputGroup label="Gig Title" required>
                <TextInput
                    icon={Type}
                    value={formData.title}
                    onChange={(e) => updateField('title', e.target.value)}
                    placeholder="e.g. Lead Guitarist for Summer Tour"
                />
            </InputGroup>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <InputGroup label="Gig Type" required>
                    <SelectInput
                        icon={Layout}
                        options={[
                            { label: 'Performance', value: 'performance' },
                            { label: 'Instruction', value: 'instruction' },
                            { label: 'Production', value: 'production' }
                        ]}
                        value={formData.gigType}
                        onChange={(e) => updateField('gigType', e.target.value)}
                    />
                </InputGroup>

                <InputGroup label="Category" required>
                    <SelectInput
                        icon={Briefcase}
                        options={[
                            { label: 'Music Video', value: 'music_video' },
                            { label: 'Commercial', value: 'commercial' },
                            { label: 'Live Event', value: 'live_event' }
                        ]}
                        value={formData.category}
                        onChange={(e) => updateField('category', e.target.value)}
                    />
                </InputGroup>
            </div>

            <InputGroup label="Tags" subtitle="Press Enter to add">
                <TextInput
                    icon={AlignLeft}
                    value={formData.tags}
                    onChange={(e) => updateField('tags', e.target.value)}
                    placeholder="Add tags separated by commas..."
                />
            </InputGroup>
        </div>
    );

    const renderStep2 = () => (
        <div className="space-y-6 animate-fadeIn">
            <InputGroup label="Artist Type" required>
                <div className="flex flex-wrap gap-3">
                    {['Dancer', 'Singer', 'Model', 'Musician', 'DJ', 'Actor', 'Other'].map(type => (
                        <Chip
                            key={type}
                            label={type}
                            selected={formData.artistType.toLowerCase() === type.toLowerCase()}
                            onClick={() => updateField('artistType', type.toLowerCase())}
                        />
                    ))}
                </div>
            </InputGroup>

            <InputGroup label="Required Skills">
                <TextInput
                    value={formData.skills}
                    onChange={(e) => updateField('skills', e.target.value)}
                    placeholder="e.g. Ballet, Tap, Sight Reading"
                />
            </InputGroup>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <InputGroup label="Gender Preference">
                    <SelectInput
                        icon={User}
                        options={[
                            { label: 'Any', value: 'any' },
                            { label: 'Female', value: 'female' },
                            { label: 'Male', value: 'male' },
                            { label: 'Non-binary', value: 'nb' }
                        ]}
                        value={formData.gender}
                        onChange={(e) => updateField('gender', e.target.value)}
                    />
                </InputGroup>

                <div className="grid grid-cols-2 gap-4">
                    <InputGroup label="Min Height (cm)">
                        <TextInput
                            type="number"
                            value={formData.minHeight}
                            onChange={(e) => updateField('minHeight', e.target.value)}
                            placeholder="150"
                        />
                    </InputGroup>
                    <InputGroup label="Max Height (cm)">
                        <TextInput
                            type="number"
                            value={formData.maxHeight}
                            onChange={(e) => updateField('maxHeight', e.target.value)}
                            placeholder="200"
                        />
                    </InputGroup>
                </div>
            </div>
        </div>
    );

    const renderStep3 = () => (
        <div className="space-y-8 animate-fadeIn">
            {/* Compensation Section */}
            <div className="bg-zinc-900/50 p-6 rounded-2xl border border-zinc-800">
                <h3 className="text-lg font-medium text-white mb-4 flex items-center gap-2">
                    <DollarSign className="text-green-400" size={20} /> Compensation
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <InputGroup label="Type">
                        <SelectInput
                            options={[
                                { label: 'Project Rate', value: 'project' },
                                { label: 'Hourly Rate', value: 'hourly' },
                                { label: 'Unpaid / Collab', value: 'unpaid' }
                            ]}
                            value={formData.compType}
                            onChange={(e) => updateField('compType', e.target.value)}
                        />
                    </InputGroup>
                    <InputGroup label="Amount (USD)">
                        <TextInput
                            type="number"
                            value={formData.amount}
                            onChange={(e) => updateField('amount', e.target.value)}
                            placeholder="0.00"
                        />
                    </InputGroup>
                </div>
            </div>

            {/* Location Section */}
            <div className="bg-zinc-900/50 p-6 rounded-2xl border border-zinc-800">
                <h3 className="text-lg font-medium text-white mb-4 flex items-center gap-2">
                    <MapPin className="text-indigo-400" size={20} /> Location & Schedule
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                    <InputGroup label="City" required>
                        <TextInput
                            value={formData.city}
                            onChange={(e) => updateField('city', e.target.value)}
                            placeholder="City, State"
                        />
                    </InputGroup>
                    <InputGroup label="Venue Name">
                        <TextInput
                            value={formData.venue}
                            onChange={(e) => updateField('venue', e.target.value)}
                            placeholder="e.g. Madison Square Garden"
                        />
                    </InputGroup>
                </div>
                <div className="mb-4">
                    <InputGroup label="Full Address">
                        <TextInput
                            value={formData.address}
                            onChange={(e) => updateField('address', e.target.value)}
                            placeholder="Street Address"
                        />
                    </InputGroup>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <InputGroup label="Start Date" required>
                        <TextInput
                            type="date"
                            icon={Calendar}
                            value={formData.startDate}
                            onChange={(e) => updateField('startDate', e.target.value)}
                        />
                    </InputGroup>
                    <InputGroup label="End Date">
                        <TextInput
                            type="date"
                            icon={Calendar}
                            value={formData.endDate}
                            onChange={(e) => updateField('endDate', e.target.value)}
                        />
                    </InputGroup>
                </div>
            </div>
        </div>
    );

    const renderStep4 = () => (
        <div className="space-y-6 animate-fadeIn">
            <InputGroup label="Description" required subtitle="Be descriptive. What's the vibe?">
                <TextArea
                    rows={6}
                    value={formData.description}
                    onChange={(e) => updateField('description', e.target.value)}
                    placeholder="Describe the role, the project, and the team..."
                />
            </InputGroup>

            <InputGroup label="Specific Requirements" subtitle="What do they need to submit?">
                <TextArea
                    rows={3}
                    value={formData.requirements}
                    onChange={(e) => updateField('requirements', e.target.value)}
                    placeholder="e.g. Submit a reel, bring tap shoes, etc."
                />
            </InputGroup>

            <InputGroup label="Additional Benefits" subtitle="Perks attract better talent.">
                <TextInput
                    icon={Sparkles}
                    value={formData.benefits}
                    onChange={(e) => updateField('benefits', e.target.value)}
                    placeholder="e.g. Travel covered, Meals provided, Footage for reel"
                />
            </InputGroup>
        </div>
    );

    const renderStep5 = () => (
        <div className="space-y-8 animate-fadeIn">
            {/* Settings */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-zinc-900/50 p-6 rounded-2xl border border-zinc-800">
                    <InputGroup label="Max Applications" subtitle="Stop accepting after X applies">
                        <TextInput
                            type="number"
                            value={formData.maxApplicants}
                            onChange={(e) => updateField('maxApplicants', e.target.value)}
                        />
                    </InputGroup>
                    <InputGroup label="Deadline">
                        <TextInput
                            type="date"
                            value={formData.deadline}
                            onChange={(e) => updateField('deadline', e.target.value)}
                        />
                    </InputGroup>
                </div>

                <div className="bg-zinc-900/50 p-6 rounded-2xl border border-zinc-800 flex flex-col justify-center space-y-4">
                    <label className="flex items-center space-x-3 cursor-pointer p-3 rounded-xl hover:bg-zinc-800 transition-colors">
                        <div className={`w-6 h-6 rounded-md border flex items-center justify-center transition-colors ${formData.urgent ? 'bg-orange-500 border-orange-500' : 'border-zinc-600'}`}
                            onClick={() => updateField('urgent', !formData.urgent)}
                        >
                            {formData.urgent && <Check size={14} className="text-white" />}
                        </div>
                        <div>
                            <span className="text-zinc-200 font-medium">Urgent Gig</span>
                            <p className="text-xs text-zinc-500">Adds an "Urgent" badge to your post</p>
                        </div>
                    </label>

                    <label className="flex items-center space-x-3 cursor-pointer p-3 rounded-xl hover:bg-zinc-800 transition-colors">
                        <div className={`w-6 h-6 rounded-md border flex items-center justify-center transition-colors ${formData.featured ? 'bg-indigo-500 border-indigo-500' : 'border-zinc-600'}`}
                            onClick={() => updateField('featured', !formData.featured)}
                        >
                            {formData.featured && <Check size={14} className="text-white" />}
                        </div>
                        <div>
                            <span className="text-zinc-200 font-medium">Feature this Gig</span>
                            <p className="text-xs text-zinc-500">Pin to top of search results (+$15.00)</p>
                        </div>
                    </label>
                </div>
            </div>

            {/* Summary Card */}
            <div className="bg-indigo-900/20 border border-indigo-500/30 rounded-2xl p-6">
                <h3 className="text-indigo-200 font-semibold mb-4 flex items-center gap-2">
                    <Eye size={20} /> Preview
                </h3>
                <div className="space-y-4">
                    <div className="flex justify-between items-start">
                        <div>
                            <div className="flex gap-2 mb-2">
                                {formData.urgent && <span className="bg-orange-500/20 text-orange-300 text-xs px-2 py-0.5 rounded font-medium">URGENT</span>}
                                <span className="bg-zinc-700 text-zinc-300 text-xs px-2 py-0.5 rounded capitalize">{formData.artistType}</span>
                            </div>
                            <h4 className="text-xl font-bold text-white mb-1">{formData.title}</h4>
                            <p className="text-zinc-400 text-sm flex items-center gap-2">
                                <MapPin size={14} /> {formData.city} • <Calendar size={14} /> {formData.startDate}
                            </p>
                        </div>
                        <div className="text-right">
                            <p className="text-2xl font-bold text-white">${formData.amount}</p>
                            <p className="text-xs text-zinc-500 uppercase tracking-wide">{formData.compType}</p>
                        </div>
                    </div>
                    <hr className="border-indigo-500/20" />
                    <p className="text-zinc-300 text-sm line-clamp-3 italic">"{formData.description}"</p>
                </div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#09090b] text-zinc-100 font-sans selection:bg-indigo-500/30">

            {/* Navbar Placeholder */}
            <div className="h-16 border-b border-zinc-800 flex items-center px-6 lg:px-12 bg-[#09090b]">
                <div className="font-bold text-xl tracking-tight text-white"><span className="text-indigo-500">Talent</span>Match</div>
            </div>

            <div className="max-w-7xl mx-auto p-6 lg:p-12">
                <div className="flex flex-col lg:flex-row lg:items-start gap-8">

                    {/* Sidebar / Progress */}
                    <StepIndicator
                        currentStep={currentStep}
                        steps={steps}
                        completedSteps={completedSteps}
                    />

                    {/* Main Form Area */}
                    <div className="flex-1 max-w-3xl">
                        <div className="mb-8 flex justify-between items-center">
                            <div>
                                <h1 className="text-3xl font-bold text-white mb-2">{steps[currentStep - 1].title}</h1>
                                <p className="text-zinc-400">{steps[currentStep - 1].subtitle}</p>
                            </div>
                            <div className="text-sm text-zinc-500 font-medium">
                                Step {currentStep} of {steps.length}
                            </div>
                        </div>

                        <div className={`transition-opacity duration-300 min-h-[400px] ${isAnimating ? 'opacity-0' : 'opacity-100'}`}>
                            {currentStep === 1 && renderStep1()}
                            {currentStep === 2 && renderStep2()}
                            {currentStep === 3 && renderStep3()}
                            {currentStep === 4 && renderStep4()}
                            {currentStep === 5 && renderStep5()}
                        </div>

                        {/* Navigation Buttons */}
                        <div className="mt-12 pt-8 border-t border-zinc-800 flex justify-between items-center">
                            <button
                                onClick={handleBack}
                                disabled={currentStep === 1}
                                className={`
                  flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all
                  ${currentStep === 1
                                        ? 'text-zinc-600 cursor-not-allowed'
                                        : 'text-zinc-300 hover:text-white hover:bg-zinc-800'}
                `}
                            >
                                <ChevronLeft size={20} /> Back
                            </button>

                            <div className="flex gap-4">
                                {currentStep === steps.length ? (
                                    <>
                                        <button className="hidden sm:flex items-center gap-2 px-6 py-3 rounded-xl font-medium text-zinc-400 hover:text-white hover:bg-zinc-800 transition-all">
                                            <Save size={18} /> Save Draft
                                        </button>
                                        <button className="flex items-center gap-2 px-8 py-3 rounded-xl font-bold bg-indigo-600 text-white hover:bg-indigo-500 hover:shadow-lg hover:shadow-indigo-500/25 transition-all transform hover:-translate-y-0.5">
                                            Publish Gig <Check size={20} />
                                        </button>
                                    </>
                                ) : (
                                    <button
                                        onClick={handleNext}
                                        className="flex items-center gap-2 px-8 py-3 rounded-xl font-bold bg-white text-black hover:bg-zinc-200 transition-all shadow-lg shadow-white/10"
                                    >
                                        Next Step <ChevronRight size={20} />
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}