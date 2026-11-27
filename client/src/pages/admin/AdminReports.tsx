import { useState } from 'react';
import { Download, FileText, Table, FileSpreadsheet, Loader2, BarChart2 } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { reportApi } from '../../api/reportApi';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function AdminReports() {
  const [activeTab, setActiveTab] = useState<'STUDENTS' | 'ATTENDANCE' | 'PERFORMANCE' | 'INTERNSHIPS' | 'CERTIFICATES' | 'FEES'>('STUDENTS');
  const [performanceSort, setPerformanceSort] = useState('gpa');
  const [performanceOrder, setPerformanceOrder] = useState('desc');

  const { data: reportData, isLoading, isFetching } = useQuery({
    queryKey: ['reports', activeTab, performanceSort, performanceOrder],
    queryFn: async () => {
      switch (activeTab) {
        case 'STUDENTS': return reportApi.getStudentReport();
        case 'ATTENDANCE': return reportApi.getAttendanceReport();
        case 'PERFORMANCE': return reportApi.getPerformanceReport(performanceSort, performanceOrder);
        case 'INTERNSHIPS': return reportApi.getInternshipReport();
        case 'CERTIFICATES': return reportApi.getCertificateReport();
        case 'FEES': return reportApi.getFeeReport();
        default: return { data: [] };
      }
    }
  });

  const data = reportData?.data || [];

  const handleExportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, activeTab);
    XLSX.writeFile(wb, `${activeTab.toLowerCase()}_report_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const handleExportCSV = () => {
    const ws = XLSX.utils.json_to_sheet(data);
    const csv = XLSX.utils.sheet_to_csv(ws);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `${activeTab.toLowerCase()}_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportPDF = () => {
    const doc = new jsPDF('landscape');
    
    // Header
    doc.setFontSize(16);
    doc.setTextColor(37, 99, 235);
    doc.text(`Official Academic System Report — ${activeTab}`, 14, 20);
    
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(`Generated on: ${new Date().toLocaleString()} | Confidential Document`, 14, 27);

    if (data.length > 0) {
      const headers = Object.keys(data[0]);
      const rows = data.map((item: any) => Object.values(item).map(v => v !== null && v !== undefined ? String(v) : '—'));

      autoTable(doc, {
        head: [headers],
        body: rows,
        startY: 32,
        styles: { fontSize: 8, cellPadding: 2 },
        headStyles: { fillColor: [37, 99, 235] },
        theme: 'striped'
      });
    } else {
      doc.text("No records available for export.", 14, 40);
    }

    doc.save(`${activeTab.toLowerCase()}_report_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const tabs: ('STUDENTS' | 'ATTENDANCE' | 'PERFORMANCE' | 'INTERNSHIPS' | 'CERTIFICATES' | 'FEES')[] = [
    'STUDENTS', 'ATTENDANCE', 'PERFORMANCE', 'INTERNSHIPS', 'CERTIFICATES', 'FEES'
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <div className="p-1.5 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800/60 rounded-lg">
              <BarChart2 className="w-5 h-5" />
            </div>
            Institutional Reports & Analytics
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Query aggregated system records and export audit datasets to PDF, Excel, or CSV format.
          </p>
        </div>

        {/* Colorful Export Controls */}
        <div className="flex items-center gap-2">
          <button 
            onClick={handleExportPDF} 
            disabled={isLoading || data.length === 0} 
            className="flex items-center gap-1.5 px-3.5 py-2 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800/60 rounded-xl transition-all disabled:opacity-40 font-bold text-xs shadow-xs cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" /> 
            <span>PDF</span>
          </button>
          <button 
            onClick={handleExportExcel} 
            disabled={isLoading || data.length === 0} 
            className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60 rounded-xl transition-all disabled:opacity-40 font-bold text-xs shadow-xs cursor-pointer"
          >
            <Table className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> 
            <span>Excel</span>
          </button>
          <button 
            onClick={handleExportCSV} 
            disabled={isLoading || data.length === 0} 
            className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800/60 rounded-xl transition-all disabled:opacity-40 font-bold text-xs shadow-xs cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" /> 
            <span>CSV</span>
          </button>
        </div>
      </div>

      {/* Colorful Tabs Row */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {tabs.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === tab 
                ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20' 
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 border border-slate-200 dark:border-slate-700'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Main Table Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        {/* Controls Bar for Performance */}
        {activeTab === 'PERFORMANCE' && (
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 flex flex-wrap items-center gap-3">
            <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase">Sort Metric:</span>
            <select 
              value={performanceSort} 
              onChange={e => setPerformanceSort(e.target.value)}
              className="bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500"
            >
              <option value="gpa" className="dark:bg-slate-800">GPA Ranking</option>
              <option value="overallPercentage" className="dark:bg-slate-800">Overall Percentage</option>
              <option value="examMarks" className="dark:bg-slate-800">Final Exam Score</option>
            </select>
            <select 
              value={performanceOrder} 
              onChange={e => setPerformanceOrder(e.target.value)}
              className="bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500"
            >
              <option value="desc" className="dark:bg-slate-800">Descending (High to Low)</option>
              <option value="asc" className="dark:bg-slate-800">Ascending (Low to High)</option>
            </select>
          </div>
        )}

        {/* Data Preview Header */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-2">
            <Download className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            Live Report Preview ({data.length} Total Records)
          </h3>
        </div>
        
        {/* Table Body */}
        <div className="overflow-x-auto min-h-[350px]">
          {isLoading || isFetching ? (
            <div className="p-12 flex flex-col justify-center items-center h-64">
              <Loader2 className="w-7 h-7 text-blue-600 animate-spin mb-3" />
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400">Generating analytical dataset...</p>
            </div>
          ) : data.length === 0 ? (
            <div className="p-12 text-center text-slate-400 dark:text-slate-500 h-64 flex flex-col justify-center items-center">
              <FileText className="w-10 h-10 mb-2 opacity-30" />
              <p className="text-xs font-medium">No records found for this report domain.</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse whitespace-nowrap">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  {Object.keys(data[0]).map((key) => (
                    <th key={key} className="py-3 px-4 text-[11px] font-bold uppercase tracking-wider">
                      {key}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {data.slice(0, 15).map((row: any, i: number) => (
                  <tr key={i} className="hover:bg-blue-50/20 dark:hover:bg-slate-800/40 transition-colors">
                    {Object.values(row).map((val: any, j: number) => (
                      <td key={j} className="py-2.5 px-4 text-slate-800 dark:text-slate-200 font-medium">
                        {val !== null && val !== undefined ? String(val) : '—'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {!isLoading && data.length > 15 && (
            <div className="p-2.5 text-center text-[11px] font-semibold text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800">
              Showing top 15 preview records. Use the Export buttons above to download the complete {data.length} records.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
