import React, { useState } from 'react';
import { 
    Calculator, 
    CheckCircle2, 
    AlertCircle, 
    TrendingUp, 
    Wallet, 
    Users, 
    Building2, 
    ShoppingCart,
    Activity
} from 'lucide-react';

// Data Referensi Klasifikasi Ekonomi
const ECONOMIC_LEVELS = [
    { id: 1, name: "Sangat Rendah", perCapita: 250000, maxExpPct: 90 },
    { id: 2, name: "Rendah", perCapita: 750000, maxExpPct: 88 },
    { id: 3, name: "Menengah Bawah", perCapita: 1000000, maxExpPct: 86 },
    { id: 4, name: "Menengah", perCapita: 3000000, maxExpPct: 84 },
    { id: 5, name: "Menengah Atas", perCapita: 5000000, maxExpPct: 82 },
    { id: 6, name: "Tinggi", perCapita: 8000000, maxExpPct: 80 },
    { id: 7, name: "Sangat Tinggi", perCapita: 10000000, maxExpPct: 78 },
];

// Helper Formatter Rupiah
const formatRp = (angka) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(angka || 0);
};

export default function App() {
    const [selectedLevelId, setSelectedLevelId] = useState('');
    const [artCount, setArtCount] = useState('');
    const [results, setResults] = useState(null);
    const [error, setError] = useState('');

    const handleCalculate = () => {
        setError('');
        
        if (!selectedLevelId) {
            setError('Pilih tingkat ekonomi terlebih dahulu.');
            return;
        }

        const art = parseInt(artCount);
        if (isNaN(art) || art < 1) {
            setError('Jumlah Anggota Rumah Tangga (ART) minimal 1 orang.');
            return;
        }

        const level = ECONOMIC_LEVELS.find(l => l.id === parseInt(selectedLevelId));
        
        // B. PERHITUNGAN OTOMATIS
        const perCapitaMonth = level.perCapita;
        const perCapitaYear = perCapitaMonth * 12;
        const hhMonth = perCapitaMonth * art;
        const hhYear = hhMonth * 12;

        // D. BATAS MAKSIMUM PENGELUARAN
        const maxExpTotalYear = hhYear * (level.maxExpPct / 100);

        // ALOKASI DISTRIBUSI PENGELUARAN (Simulasi Proporsional)
        // Kita pecah batas maksimum pengeluaran setahun menjadi 3 bagian: 
        // Rumah Tangga (5%), Konsumsi (45%), Usaha (50%)
        const tab15YearTotal = Math.floor(maxExpTotalYear * 0.05);
        const tab16YearTotal = Math.floor(maxExpTotalYear * 0.45);
        const tab26YearTotal = maxExpTotalYear - tab15YearTotal - tab16YearTotal; // Sisanya agar pas 100% dari alokasi

        // ==========================================
        // E. OUTPUT PREDIKSI
        // ==========================================

        // TABEL 15: Pengeluaran Rumah Tangga
        const listrikYear = Math.floor(tab15YearTotal * 0.6);
        const pulsaYear = tab15YearTotal - listrikYear;
        const t15 = {
            listrikMonth: Math.floor(listrikYear / 12),
            listrikYear,
            pulsaMonth: Math.floor(pulsaYear / 12),
            pulsaYear,
            totalYear: tab15YearTotal
        };

        // TABEL 16: Pengeluaran Konsumsi Rumah Tangga
        const makananYear = Math.floor(tab16YearTotal * 0.6);
        const bukanMakananRutinBulanYear = Math.floor(tab16YearTotal * 0.3);
        const bukanMakananRutinTahun = tab16YearTotal - makananYear - bukanMakananRutinBulanYear;
        const t16 = {
            makananWeek: Math.floor(makananYear / 52),
            makananYear,
            bukanMakananRutinMonth: Math.floor(bukanMakananRutinBulanYear / 12),
            bukanMakananRutinBulanYear,
            bukanMakananRutinTahun,
            totalYear: tab16YearTotal
        };

        // TABEL 26: Rincian Pengeluaran Usaha
        const upah = Math.floor(tab26YearTotal * 0.3);
        const produksi = Math.floor(tab26YearTotal * 0.4);
        const biayaLain = Math.floor(tab26YearTotal * 0.05);
        const operasional = Math.floor(tab26YearTotal * 0.2);
        const nonOperasional = tab26YearTotal - upah - produksi - biayaLain - operasional;
        const t26 = {
            upah, produksi, biayaLain, operasional, nonOperasional,
            total: tab26YearTotal
        };

        // TABEL 27: Rincian Pendapatan Usaha (Harus profit/laba > pengeluaran usaha)
        const t27Total = Math.floor(tab26YearTotal * 1.35); // Simulasi Profit 35%
        const penjualan = Math.floor(t27Total * 0.9);
        const pendapatanLain = t27Total - penjualan;
        const t27 = {
            penjualan, pendapatanLain, total: t27Total
        };

        // SISA PENDAPATAN / TABUNGAN (G. VALIDASI)
        const totalPengeluaranKeseluruhan = tab15YearTotal + tab16YearTotal + tab26YearTotal;
        const sisaPendapatan = hhYear - totalPengeluaranKeseluruhan;

        setResults({
            level, art,
            perCapitaMonth, perCapitaYear, hhMonth, hhYear, maxExpTotalYear,
            t15, t16, t26, t27,
            totalPengeluaranKeseluruhan,
            sisaPendapatan
        });
    };

    return (
        <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans text-slate-800">
            <div className="max-w-5xl mx-auto space-y-6">
                
                {/* Header */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                    <div className="flex items-center gap-4">
                        <div className="bg-blue-600 p-3 rounded-lg text-white">
                            <Calculator size={28} />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-slate-900">Kalkulator Responden Ekonomi</h1>
                            <p className="text-slate-500">Simulasi Pendapatan dan Prediksi Pengeluaran Rumah Tangga & Usaha</p>
                        </div>
                    </div>
                </div>

                {/* A. INPUT SECTION */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                    <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 border-b pb-2">
                        <Activity className="text-blue-600" size={20}/> 
                        A. Form Input Data
                    </h2>
                    
                    {error && (
                        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg flex items-center gap-2 text-sm">
                            <AlertCircle size={16} />
                            {error}
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">1. Tingkat Ekonomi</label>
                            <select 
                                value={selectedLevelId}
                                onChange={(e) => setSelectedLevelId(e.target.value)}
                                className="w-full p-3 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                            >
                                <option value="">-- Pilih Tingkat Ekonomi --</option>
                                {ECONOMIC_LEVELS.map(level => (
                                    <option key={level.id} value={level.id}>
                                        {level.name} ({formatRp(level.perCapita)}/Kapita)
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">2. Jumlah Anggota Rumah Tangga (ART)</label>
                            <input 
                                type="number" 
                                min="1"
                                placeholder="Contoh: 4"
                                value={artCount}
                                onChange={(e) => setArtCount(e.target.value)}
                                className="w-full p-3 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                            />
                        </div>
                    </div>
                    
                    <button 
                        onClick={handleCalculate}
                        className="w-full md:w-auto px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
                    >
                        <Calculator size={18} />
                        HITUNG PREDIKSI
                    </button>
                </div>

                {/* RESULTS SECTION */}
                {results && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        
                        {/* C. RINGKASAN PENDAPATAN */}
                        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                            <div className="bg-slate-50 px-6 py-4 border-b border-slate-200">
                                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                                    <Wallet className="text-blue-600" size={20}/> 
                                    C. Ringkasan Pendapatan
                                </h3>
                            </div>
                            <div className="p-0 overflow-x-auto">
                                <table className="w-full text-left text-sm whitespace-nowrap">
                                    <thead className="bg-slate-100 text-slate-600">
                                        <tr>
                                            <th className="px-6 py-3 font-semibold">Uraian</th>
                                            <th className="px-6 py-3 font-semibold text-right">Nilai</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        <tr className="hover:bg-slate-50"><td className="px-6 py-3">Tingkat Ekonomi</td><td className="px-6 py-3 text-right font-medium">{results.level.name}</td></tr>
                                        <tr className="hover:bg-slate-50"><td className="px-6 py-3">Jumlah ART</td><td className="px-6 py-3 text-right font-medium">{results.art} Orang</td></tr>
                                        <tr className="hover:bg-slate-50"><td className="px-6 py-3">Pendapatan Per Kapita / Bulan</td><td className="px-6 py-3 text-right font-medium">{formatRp(results.perCapitaMonth)}</td></tr>
                                        <tr className="hover:bg-slate-50"><td className="px-6 py-3">Pendapatan Per Kapita / Tahun</td><td className="px-6 py-3 text-right font-medium">{formatRp(results.perCapitaYear)}</td></tr>
                                        <tr className="hover:bg-slate-50 bg-blue-50/50"><td className="px-6 py-3 font-semibold text-blue-900">Pendapatan Rumah Tangga / Bulan</td><td className="px-6 py-3 text-right font-bold text-blue-700">{formatRp(results.hhMonth)}</td></tr>
                                        <tr className="hover:bg-slate-50 bg-blue-50/50"><td className="px-6 py-3 font-semibold text-blue-900">Pendapatan Rumah Tangga / Tahun</td><td className="px-6 py-3 text-right font-bold text-blue-700">{formatRp(results.hhYear)}</td></tr>
                                        <tr className="bg-slate-100"><td className="px-6 py-3 text-xs text-slate-500 italic">Batas Maks. Pengeluaran ({results.level.maxExpPct}%)</td><td className="px-6 py-3 text-right text-xs text-slate-500 italic">{formatRp(results.maxExpTotalYear)}</td></tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* E. OUTPUT PREDIKSI (Tabel 15 & 16) */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            
                            {/* TABEL 15 */}
                            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                                <div className="bg-slate-50 px-6 py-4 border-b border-slate-200">
                                    <h3 className="font-bold text-slate-800 flex items-center gap-2">
                                        <Users className="text-orange-500" size={20}/> 
                                        15. Pengeluaran Rumah Tangga
                                    </h3>
                                </div>
                                <div className="p-0 overflow-x-auto">
                                    <table className="w-full text-left text-sm">
                                        <thead className="bg-slate-100 text-slate-600">
                                            <tr>
                                                <th className="px-4 py-3 font-semibold w-8">No</th>
                                                <th className="px-4 py-3 font-semibold">Uraian</th>
                                                <th className="px-4 py-3 font-semibold w-24">Periode</th>
                                                <th className="px-4 py-3 font-semibold text-right">Nilai (Rp)</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            <tr className="hover:bg-slate-50">
                                                <td className="px-4 py-3 text-slate-500">15.a</td>
                                                <td className="px-4 py-3">Pengeluaran listrik</td>
                                                <td className="px-4 py-3 text-slate-500">Bulanan</td>
                                                <td className="px-4 py-3 text-right font-medium">{formatRp(results.t15.listrikMonth)}</td>
                                            </tr>
                                            <tr className="hover:bg-slate-50">
                                                <td className="px-4 py-3 text-slate-500">15.b</td>
                                                <td className="px-4 py-3">Pengeluaran pulsa dan internet</td>
                                                <td className="px-4 py-3 text-slate-500">Bulanan</td>
                                                <td className="px-4 py-3 text-right font-medium">{formatRp(results.t15.pulsaMonth)}</td>
                                            </tr>
                                            <tr className="bg-orange-50/50">
                                                <td colSpan="3" className="px-4 py-3 font-semibold text-orange-900">Total Pengeluaran Rumah Tangga (Setahun)</td>
                                                <td className="px-4 py-3 text-right font-bold text-orange-700">{formatRp(results.t15.totalYear)}</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            {/* TABEL 16 */}
                            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                                <div className="bg-slate-50 px-6 py-4 border-b border-slate-200">
                                    <h3 className="font-bold text-slate-800 flex items-center gap-2">
                                        <ShoppingCart className="text-emerald-500" size={20}/> 
                                        16. Pengeluaran Konsumsi
                                    </h3>
                                </div>
                                <div className="p-0 overflow-x-auto">
                                    <table className="w-full text-left text-sm">
                                        <thead className="bg-slate-100 text-slate-600">
                                            <tr>
                                                <th className="px-4 py-3 font-semibold w-8">No</th>
                                                <th className="px-4 py-3 font-semibold">Uraian</th>
                                                <th className="px-4 py-3 font-semibold w-24">Periode</th>
                                                <th className="px-4 py-3 font-semibold text-right">Nilai (Rp)</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            <tr className="hover:bg-slate-50">
                                                <td className="px-4 py-3 text-slate-500">16.a</td>
                                                <td className="px-4 py-3">Rata-rata pengeluaran makanan</td>
                                                <td className="px-4 py-3 text-slate-500">Mingguan</td>
                                                <td className="px-4 py-3 text-right font-medium">{formatRp(results.t16.makananWeek)}</td>
                                            </tr>
                                            <tr className="hover:bg-slate-50">
                                                <td className="px-4 py-3 text-slate-500">16.b</td>
                                                <td className="px-4 py-3">Bukan makanan rutin keluarga</td>
                                                <td className="px-4 py-3 text-slate-500">Bulanan</td>
                                                <td className="px-4 py-3 text-right font-medium">{formatRp(results.t16.bukanMakananRutinMonth)}</td>
                                            </tr>
                                            <tr className="hover:bg-slate-50">
                                                <td className="px-4 py-3 text-slate-500">16.c</td>
                                                <td className="px-4 py-3">Bukan makanan rutin keluarga</td>
                                                <td className="px-4 py-3 text-slate-500">Tahunan</td>
                                                <td className="px-4 py-3 text-right font-medium">{formatRp(results.t16.bukanMakananRutinTahun)}</td>
                                            </tr>
                                            <tr className="bg-emerald-50/50">
                                                <td colSpan="3" className="px-4 py-3 font-semibold text-emerald-900">Total Pengeluaran Konsumsi (Setahun)</td>
                                                <td className="px-4 py-3 text-right font-bold text-emerald-700">{formatRp(results.t16.totalYear)}</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>

                        {/* TABEL 26 & 27 */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* TABEL 26 */}
                            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                                <div className="bg-slate-50 px-6 py-4 border-b border-slate-200">
                                    <h3 className="font-bold text-slate-800 flex items-center gap-2">
                                        <Building2 className="text-rose-500" size={20}/> 
                                        26. Rincian Pengeluaran Usaha (Setahun)
                                    </h3>
                                </div>
                                <div className="p-0 overflow-x-auto">
                                    <table className="w-full text-left text-sm">
                                        <thead className="bg-slate-100 text-slate-600">
                                            <tr>
                                                <th className="px-4 py-3 font-semibold w-8">No</th>
                                                <th className="px-4 py-3 font-semibold">Uraian</th>
                                                <th className="px-4 py-3 font-semibold text-right">Nilai (Rp)</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            <tr className="hover:bg-slate-50"><td className="px-4 py-3 text-slate-500">26.a</td><td className="px-4 py-3">Upah, gaji, jaminan sosial</td><td className="px-4 py-3 text-right font-medium">{formatRp(results.t26.upah)}</td></tr>
                                            <tr className="hover:bg-slate-50"><td className="px-4 py-3 text-slate-500">26.b</td><td className="px-4 py-3">Biaya produksi</td><td className="px-4 py-3 text-right font-medium">{formatRp(results.t26.produksi)}</td></tr>
                                            <tr className="hover:bg-slate-50"><td className="px-4 py-3 text-slate-500">26.c</td><td className="px-4 py-3">Biaya lainnya</td><td className="px-4 py-3 text-right font-medium">{formatRp(results.t26.biayaLain)}</td></tr>
                                            <tr className="hover:bg-slate-50"><td className="px-4 py-3 text-slate-500">26.d</td><td className="px-4 py-3">Biaya operasional (listrik, pulsa, dll)</td><td className="px-4 py-3 text-right font-medium">{formatRp(results.t26.operasional)}</td></tr>
                                            <tr className="hover:bg-slate-50"><td className="px-4 py-3 text-slate-500">26.e</td><td className="px-4 py-3">Biaya non-operasional</td><td className="px-4 py-3 text-right font-medium">{formatRp(results.t26.nonOperasional)}</td></tr>
                                            <tr className="bg-rose-50/50">
                                                <td className="px-4 py-3 font-semibold text-rose-900">26.f</td>
                                                <td className="px-4 py-3 font-semibold text-rose-900">Total pengeluaran usaha (a+b+c+d+e)</td>
                                                <td className="px-4 py-3 text-right font-bold text-rose-700">{formatRp(results.t26.total)}</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            {/* TABEL 27 */}
                            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                                <div className="bg-slate-50 px-6 py-4 border-b border-slate-200">
                                    <h3 className="font-bold text-slate-800 flex items-center gap-2">
                                        <TrendingUp className="text-teal-600" size={20}/> 
                                        27. Rincian Produksi / Pendapatan Usaha
                                    </h3>
                                </div>
                                <div className="p-0 overflow-x-auto">
                                    <table className="w-full text-left text-sm h-full">
                                        <thead className="bg-slate-100 text-slate-600">
                                            <tr>
                                                <th className="px-4 py-3 font-semibold w-8">No</th>
                                                <th className="px-4 py-3 font-semibold">Uraian</th>
                                                <th className="px-4 py-3 font-semibold text-right">Nilai (Rp)</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            <tr className="hover:bg-slate-50"><td className="px-4 py-3 text-slate-500">27.a</td><td className="px-4 py-3">Nilai produksi/pendapatan/penjualan</td><td className="px-4 py-3 text-right font-medium">{formatRp(results.t27.penjualan)}</td></tr>
                                            <tr className="hover:bg-slate-50"><td className="px-4 py-3 text-slate-500">27.b</td><td className="px-4 py-3">Pendapatan lainnya</td><td className="px-4 py-3 text-right font-medium">{formatRp(results.t27.pendapatanLain)}</td></tr>
                                            <tr className="bg-teal-50/50">
                                                <td className="px-4 py-3 font-semibold text-teal-900">27.c</td>
                                                <td className="px-4 py-3 font-semibold text-teal-900">Total nilai pendapatan (a+b)</td>
                                                <td className="px-4 py-3 text-right font-bold text-teal-700">{formatRp(results.t27.total)}</td>
                                            </tr>
                                            {/* Baris Kosong untuk meratakan tinggi tabel */}
                                            <tr><td colSpan="3" className="px-4 py-5 border-none"></td></tr>
                                            <tr><td colSpan="3" className="px-4 py-[22px] border-none"></td></tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>

                        {/* F. RINGKASAN AKHIR */}
                        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mb-12">
                            <div className="bg-slate-800 px-6 py-4">
                                <h3 className="font-bold text-white flex items-center gap-2">
                                    <CheckCircle2 className="text-green-400" size={20}/> 
                                    F. Ringkasan Akhir (Validasi)
                                </h3>
                            </div>
                            <div className="p-0 overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <tbody className="divide-y divide-slate-100">
                                        <tr className="hover:bg-slate-50">
                                            <td className="px-6 py-4 font-semibold text-slate-700">Pendapatan Rumah Tangga / Bulan</td>
                                            <td className="px-6 py-4 text-right font-bold text-slate-900">{formatRp(results.hhMonth)}</td>
                                        </tr>
                                        <tr className="hover:bg-slate-50 bg-blue-50/30">
                                            <td className="px-6 py-4 font-semibold text-blue-900">Pendapatan Rumah Tangga / Tahun</td>
                                            <td className="px-6 py-4 text-right font-bold text-blue-700 text-lg">{formatRp(results.hhYear)}</td>
                                        </tr>
                                        
                                        <tr className="hover:bg-slate-50"><td className="px-6 py-3 pl-10 text-slate-600 border-t-2 border-slate-200">- Total Pengeluaran Rumah Tangga (Tabel 15)</td><td className="px-6 py-3 text-right font-medium border-t-2 border-slate-200">{formatRp(results.t15.totalYear)}</td></tr>
                                        <tr className="hover:bg-slate-50"><td className="px-6 py-3 pl-10 text-slate-600">- Total Pengeluaran Konsumsi (Tabel 16)</td><td className="px-6 py-3 text-right font-medium">{formatRp(results.t16.totalYear)}</td></tr>
                                        <tr className="hover:bg-slate-50"><td className="px-6 py-3 pl-10 text-slate-600">- Total Pengeluaran Usaha (Tabel 26)</td><td className="px-6 py-3 text-right font-medium">{formatRp(results.t26.total)}</td></tr>
                                        
                                        <tr className="bg-red-50/50">
                                            <td className="px-6 py-4 font-semibold text-red-900 border-t border-red-200">Total Pengeluaran Keseluruhan (Setahun)</td>
                                            <td className="px-6 py-4 text-right font-bold text-red-700 text-lg border-t border-red-200">{formatRp(results.totalPengeluaranKeseluruhan)}</td>
                                        </tr>
                                        
                                        <tr className="bg-green-50">
                                            <td className="px-6 py-5 font-bold text-green-900 border-t-2 border-green-200">Sisa Pendapatan / Tabungan (Setahun)</td>
                                            <td className="px-6 py-5 text-right font-bold text-green-700 text-xl border-t-2 border-green-200">{formatRp(results.sisaPendapatan)}</td>
                                        </tr>
                                        
                                        <tr>
                                            <td className="px-6 py-4 font-semibold text-slate-700">Status Validasi Sistem</td>
                                            <td className="px-6 py-4 text-right">
                                                {results.sisaPendapatan >= 0 ? (
                                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-green-100 text-green-800 text-sm font-bold rounded-full">
                                                        <CheckCircle2 size={16} /> Surplus (Pengeluaran ≤ Pendapatan)
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-100 text-red-800 text-sm font-bold rounded-full">
                                                        <AlertCircle size={16} /> Defisit
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}