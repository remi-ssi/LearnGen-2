import AuthenticatedLayout from '@/Components/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import { Plus, Filter, ArrowUpDown, Upload, X } from 'lucide-react';
import { useState } from 'react';
import Modal from '@/Components/Modal';

export default function Sessions() {
    const [showModal, setShowModal] = useState(false);
    const openModal = () => setShowModal(true);
    const closeModal = () => setShowModal(false);

    const [formData, setFormData] = useState({
        title: '',
        availabletime: '',
        difficulty: 'medium',
        technique: 'pomodoro',
        file: null,
    });

    const [fileName, setFileName] = useState('');
    const [fileError, setFileError] = useState('');

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        setFileError('');

        if (!file) return;

        const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
        const maxSize = 10 * 1024 * 1024; // 10MB

        if (!allowedTypes.includes(file.type)) {
            setFileError('Only PDF, DOCX, and TXT files are allowed');
            return;
        }

        if (file.size > maxSize) {
            setFileError('File size must be less than 10MB');
            return;
        }

        setFormData(prev => ({ ...prev, file }));
        setFileName(file.name);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        const form = new formData();
        form.append('title', formData.title);
        form.append('availableTime', formData.availabletime);
        form.append('difficulty', formData.difficulty);
        form.append('technique', formData.technique);
        if (formData.file) {
            form.append('file', formData.file);
        }

        router.post('/session/generate', form, {
            onSuccess: () => {
                closeModal();
                alert('Text extracted successfully')
            },
            onError: () => {
                console.error(errors);
            }
        });
    };

    return (
        <AuthenticatedLayout>
            <Head title="Sessions" />

            <div className="min-h-screen bg-white p-8">
                <div className="max-w-7xl mx-auto">
                    
                    {/* Header */}
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h1 className="text-3xl font-bold text-[#1A1428]">Sessions</h1>
                            <p className="text-[#9B6FD4] mt-1">Manage your learning sessions and view reports</p>
                        </div>

                        <button 
                            onClick={openModal} 
                            className="flex items-center gap-2 bg-[#2a1040] hover:bg-[#3a1f5c] text-white px-6 py-3 rounded-2xl font-medium transition-all active:scale-95"
                        >
                            <Plus className="h-5 w-5" />
                            Generate Session
                        </button>
                    </div>

                    {/* Filters and Search */}
                    <div className="flex flex-col sm:flex-row gap-4 mb-8">
                        
                        {/* Search Bar */}
                        <div className="flex-1 relative">
                            <input
                                type="text"
                                placeholder="Quick Search..."
                                className="w-full bg-white border border-gray-300 rounded-2xl px-5 py-3 text-[#1A1428] placeholder:text-[#9B6FD4]/70 focus:outline-none focus:border-[#9B6FD4] focus:ring-1 focus:ring-[#9B6FD4]/30"
                            />
                        </div>

                        {/* Filter & Sort */}
                        <div className="flex gap-3">
                            {/* Filter */}
                            <div className="flex items-center gap-2 bg-white border border-gray-300 rounded-2xl px-5 py-3 h-[50px]">
                                <Filter className="h-4 w-4 text-[#9B6FD4] flex-shrink-0" />
                                <span className="text-sm text-[#9B6FD4] whitespace-nowrap">Filter by:</span>
                                <select className="bg-transparent text-[#1A1428] focus:outline-none cursor-pointer text-sm appearance-none border-none">
                                    <option>Type</option>
                                    <option>Subject</option>
                                    <option>Duration</option>
                                </select>
                            </div>

                            {/* Sort */}
                            <div className="flex items-center gap-2 bg-white border border-gray-300 rounded-2xl px-5 py-3 h-[50px]">
                                <ArrowUpDown className="h-4 w-4 text-[#9B6FD4] flex-shrink-0" />
                                <span className="text-sm text-[#9B6FD4] whitespace-nowrap">Sort by:</span>
                                <select className="bg-transparent text-[#1A1428] focus:outline-none cursor-pointer text-sm appearance-none border-none">
                                    <option>Date</option>
                                    <option>Status</option>
                                    <option>Name</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="flex border-b border-gray-300 mb-8">
                        <button className="px-6 py-4 text-sm font-medium border-b-2 border-[#9B6FD4] text-[#9B6FD4]">
                            All
                        </button>
                        <button className="px-6 py-4 text-sm font-medium text-[#C9A0F0] hover:text-[#1A1428] transition-colors">
                            Completed
                        </button>
                        <button className="px-6 py-4 text-sm font-medium text-[#C9A0F0] hover:text-[#1A1428] transition-colors">
                            Paused
                        </button>
                    </div>

                    {/* Empty State */}
                    <div className="flex flex-col items-center justify-center py-24 text-center">
                        <div className="w-24 h-24 rounded-3xl bg-[#F3E8FF] flex items-center justify-center mb-6">
                            <div className="text-[60px] opacity-75">📚</div>
                        </div>
                        
                        <h3 className="text-2xl font-semibold text-[#1A1428] mb-3">
                            No sessions yet
                        </h3>
                        <p className="text-[#C9A0F0] max-w-md mb-8">
                            Start a session to view its report. Your learning history will appear here.
                        </p>

                        <button 
                            onClick={openModal}
                            className="flex items-center gap-3 bg-[#2a1040] hover:bg-[#3a1f5c] text-white px-8 py-4 rounded-2xl font-medium transition-all active:scale-95"
                        ><Plus className="h-5 w-5" /> Generate Your First Session
                        </button>
                    </div>
                </div>
            </div>

            {/* Modal */}
            <Modal show={showModal} onClose={closeModal} maxWidth="2xl">
                <div className="p-8">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-2xl font-semibold text-[#2a1040]">Generate New Session</h2>
                        <button onClick={closeModal} className="text-gray-400 hover:text-gray-600"
                        > <X className="h-6 w-6" />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">

                        {/* Session Title */}
                        <div>
                            <label className="block text-sm font-medium text-[#2a1040] mb-2">Session Title</label>
                            <input type="text" name="title" value={formData.title} onChange={handleInputChange} placeholder="e.g. Data Analytics Chapter 3"
                                className="w-full px-5 py-3 bg-white border border-[#5a3585] text-[#9B6FD4] rounded-2xl focus:outline-none focus:border-[#3a1f5c]" 
                                required 
                            />
                        </div>

                        {/* Available Time */}
                        <div>
                            <label className="block text-sm font-medium text-[#2a1040] mb-2">Available Time (minutes)</label>
                            <input type="number" name="availabletime" value={formData.availabletime} onChange={handleInputChange} 
                                placeholder="60" min="10" className="w-full px-5 py-3 bg-white border border-[#5a3585] text-[#9B6FD4] rounded-2xl focus:outline-none focus:border-[#3a1f5c]" 
                                required 
                            />
                        </div>

                        {/* Difficulty Level */}
                        <div>
                            <label className="block text-sm font-medium text-[#1A1428] mb-2">Difficulty Level</label>
                            <div className="grid grid-cols-3 gap-3">
                                {['easy', 'medium', 'hard'].map((level) => (
                                    <label
                                        key={level}
                                        className={`flex items-center justify-center py-3 rounded-2xl border cursor-pointer transition-all
                                            ${formData.difficulty === level ? 'border-[#9B6FD4] bg-[#F3E8FF] text-[#9B6FD4]' : 'border-gray-300 hover:border-gray-400'}`}
                                    >
                                        <input type="radio" name="difficulty"  value={level} checked={formData.difficulty === level} 
                                            onChange={handleInputChange} className="hidden" 
                                        />
                                        <span className="capitalize font-medium">{level}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Study Technique */}
                        <div>
                            <label className="block text-sm font-medium text-[#2a1040] mb-2">Study Technique</label>
                            <select name="technique" value={formData.technique} onChange={handleInputChange} 
                                className="w-full px-5 py-3 bg-white border border-[#5a3585] rounded-2xl focus:outline-none focus:border-[#9B6FD4] text-[#9B6FD4]"
                            >
                                <option value="pomodoro">Pomodoro Technique</option>
                                <option value="feynman">Feynman Technique</option>
                            </select>
                        </div>

                        {/* File Upload */}
                        <div>
                            <label className="block text-sm font-medium text-[#2a1040] mb-2">Upload Material (PDF, DOCX, TXT)</label>
                            <div className="border-2 border-dashed border-gray-300 rounded-3xl p-8 text-center hover:border-[#9B6FD4] transition-colors">
                                <Upload className="h-10 w-10 text-[#9B6FD4] mx-auto mb-3" />
                                <p className="text-sm text-gray-600 mb-1">Drag & drop or click to upload</p>
                                <p className="text-sm text-[#C9A0F0]">Maximum file size: 10MB</p>

                                <input type="file" accept=".pdf,.docx,.txt" onChange={handleFileChange} className="hidden"  id="file-upload"/>

                                <label htmlFor="file-upload" className="mt-4 inline-block px-6 py-2.5 bg-[#9B6FD4] hover:bg-[#8A5FC0] text-white text-sm font-medium rounded-2xl cursor-pointer transition-all"
                                >Choose File</label>

                                {fileName && (
                                    <div className="mt-4 text-sm text-green-600 font-medium">✓ {fileName}</div>
                                )}
                                {fileError && (
                                    <div className="mt-4 text-sm text-red-600">{fileError}</div>
                                )}
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex justify-end gap-3 pt-4">
                            <button type="button" onClick={closeModal} className="px-6 py-3 text-[#2a1040] hover:bg-gray-100 rounded-2xl transition-colors"
                                >Cancel</button>
                            
                            <button type="submit" className="px-7 py-3 bg-[#2a1040] hover:bg-[#3a1f5c] text-white rounded-2xl transition-colors"
                                >Generate</button>
                        </div>
                    </form>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}