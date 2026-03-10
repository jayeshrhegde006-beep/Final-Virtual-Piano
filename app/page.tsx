"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, Music, FileText, Play, Square, Download, Copy, Check } from "lucide-react";
import { MidiToPianoConverter, MidiNote } from "@/lib/midiParser";

export default function Home() {
    const [file, setFile] = useState<File | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [sheet, setSheet] = useState<string>("");
    const [copied, setCopied] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const uploadedFile = event.target.files?.[0];
        if (!uploadedFile) return;

        setFile(uploadedFile);
        setIsProcessing(true);

        try {
            const buffer = await uploadedFile.arrayBuffer();
            const converter = new MidiToPianoConverter();
            const notes = converter.parseMidi(buffer);
            const generatedSheet = converter.generateSheet(notes);
            setSheet(generatedSheet);
        } catch (error) {
            console.error("Error processing MIDI:", error);
            alert("Failed to process MIDI file. Please ensure it's a valid .mid file.");
        } finally {
            setIsProcessing(false);
        }
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(sheet);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <main className="min-h-screen premium-gradient flex flex-col items-center justify-center p-6 md:p-24 relative overflow-hidden">
            {/* Background Decorative Elements */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-premium-gold/5 blur-[120px] rounded-full pointer-events-none" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-premium-gold/5 blur-[120px] rounded-full pointer-events-none" />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="z-10 w-full max-w-4xl space-y-8"
            >
                <header className="text-center space-y-4">
                    <motion.div
                        initial={{ scale: 0.8 }}
                        animate={{ scale: 1 }}
                        className="inline-flex p-3 rounded-2xl glass mb-2"
                    >
                        <Music className="w-8 h-8 text-premium-gold gold-glow" />
                    </motion.div>
                    <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-white gold-glow">
                        MIDI <span className="text-premium-gold">to</span> Virtual Piano
                    </h1>
                    <p className="text-slate-400 text-lg max-w-xl mx-auto">
                        Convert your MIDI files into premium virtual piano sheet music instantly.
                    </p>
                </header>

                <section className="glass rounded-3xl p-8 shadow-2xl overflow-hidden relative border border-white/10">
                    {!sheet ? (
                        <motion.div
                            whileHover={{ scale: 1.01 }}
                            whileTap={{ scale: 0.99 }}
                            onClick={() => fileInputRef.current?.click()}
                            className="border-2 border-dashed border-white/10 rounded-2xl p-12 flex flex-col items-center justify-center cursor-pointer hover:bg-white/[0.02] transition-colors group"
                        >
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileUpload}
                                accept=".mid,.midi"
                                className="hidden"
                            />
                            <div className="p-6 rounded-full bg-premium-gold/10 group-hover:bg-premium-gold/20 transition-colors mb-4">
                                <Upload className="w-12 h-12 text-premium-gold" />
                            </div>
                            <p className="text-lg font-medium text-slate-200">
                                {isProcessing ? "Processing Artistry..." : "Drop your MIDI file here"}
                            </p>
                            <p className="text-sm text-slate-500 mt-2">Supports .mid and .midi files</p>
                        </motion.div>
                    ) : (
                        <div className="space-y-6">
                            <div className="flex items-center justify-between border-b border-white/10 pb-4">
                                <div className="flex items-center space-x-3">
                                    <div className="p-2 rounded-lg bg-premium-gold/10">
                                        <FileText className="w-5 h-5 text-premium-gold" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-white">{file?.name}</h3>
                                        <p className="text-xs text-slate-500 uppercase tracking-widest">Sheet Music Generated</p>
                                    </div>
                                </div>
                                <div className="flex space-x-2">
                                    <button
                                        onClick={copyToClipboard}
                                        className="flex items-center space-x-2 px-4 py-2 rounded-xl glass hover:bg-white/10 transition-all text-sm font-medium"
                                    >
                                        {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                                        <span>{copied ? "Copied" : "Copy Sheet"}</span>
                                    </button>
                                    <button
                                        onClick={() => { setSheet(""); setFile(null) }}
                                        className="px-4 py-2 rounded-xl glass hover:bg-red-500/10 hover:text-red-400 transition-all text-sm font-medium"
                                    >
                                        Reset
                                    </button>
                                </div>
                            </div>

                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="bg-black/40 rounded-xl p-6 font-mono text-sm h-96 overflow-y-auto leading-relaxed text-slate-300"
                            >
                                <pre className="whitespace-pre-wrap">{sheet}</pre>
                            </motion.div>

                            <div className="flex items-center justify-center space-x-4">
                                <button className="flex items-center space-x-2 px-8 py-4 bg-premium-gold text-premium-dark rounded-2xl font-bold hover:shadow-[0_0_30px_rgba(212,175,55,0.4)] transition-all transform hover:-translate-y-1">
                                    <Play className="w-5 h-5 fill-current" />
                                    <span>Start Playback Demo</span>
                                </button>
                                <button className="flex items-center space-x-2 px-8 py-4 glass text-white rounded-2xl font-bold hover:bg-white/10 transition-all">
                                    <Download className="w-5 h-5" />
                                    <span>Export .txt</span>
                                </button>
                            </div>
                        </div>
                    )}
                </section>

                <footer className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="glass p-6 rounded-2xl space-y-2">
                        <h4 className="text-premium-gold font-bold">Fast Conversion</h4>
                        <p className="text-slate-500 text-sm italic">"Studio-grade parsing in milliseconds."</p>
                    </div>
                    <div className="glass p-6 rounded-2xl space-y-2">
                        <h4 className="text-premium-gold font-bold">Virtual Scale</h4>
                        <p className="text-slate-500 text-sm italic">"Perfectly mapped to Virtual Piano standards."</p>
                    </div>
                    <div className="glass p-6 rounded-2xl space-y-2">
                        <h4 className="text-premium-gold font-bold">Safe & Local</h4>
                        <p className="text-slate-500 text-sm italic">"Your files never leave your browser."</p>
                    </div>
                </footer>
            </motion.div>
        </main>
    );
}
