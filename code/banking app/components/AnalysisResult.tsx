import React, { useState, useEffect } from 'react';
import { AnalysisData, Transaction } from '../types';
import SummaryCard from './SummaryCard';
import TransactionTable from './TransactionTable';
import { getExchangeRate } from '../services/exchangeRateService';
import ErrorDisplay from './ErrorDisplay';


// Type assertion for jsPDF libraries loaded from CDN
declare const jspdf: any;

interface AnalysisResultProps {
  data: AnalysisData;
}

const currencies: { [key: string]: string } = {
    "USD": "United States Dollar",
    "EUR": "Euro",
    "JPY": "Japanese Yen",
    "GBP": "British Pound Sterling",
    "AUD": "Australian Dollar",
    "CAD": "Canadian Dollar",
    "CHF": "Swiss Franc",
    "CNY": "Chinese Yuan",
    "INR": "Indian Rupee",
    "BRL": "Brazilian Real",
    "RUB": "Russian Ruble",
    "ZAR": "South African Rand"
};

const ArrowUpIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
    </svg>
);

const ArrowDownIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
    </svg>
);

const ExclamationIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
    </svg>
);

const ChartBarIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
);

const DownloadIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
    </svg>
);

const FileIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
);


const AnalysisResult: React.FC<AnalysisResultProps> = ({ data }) => {
  const { summary: originalSummary } = data;
  const initialTargetCurrency = Object.keys(currencies).find(c => c !== originalSummary.currency) || 'USD';
  
  const [targetCurrency, setTargetCurrency] = useState(initialTargetCurrency);
  const [isConverting, setIsConverting] = useState(false);
  const [conversionError, setConversionError] = useState<string | null>(null);
  const [convertedData, setConvertedData] = useState<AnalysisData | null>(null);

  // Reset conversion state if the base data changes
  useEffect(() => {
    setConvertedData(null);
    setConversionError(null);
    const newInitialTarget = Object.keys(currencies).find(c => c !== data.summary.currency) || 'USD';
    setTargetCurrency(newInitialTarget);
  }, [data]);

  const displayData = convertedData || data;
  const { transactions, summary } = displayData;
  const { currency } = summary;

  const creditTxs = transactions.filter(tx => tx.type === 'credit');
  const debitTxs = transactions.filter(tx => tx.type === 'debit');
  const chargeTxs = transactions.filter(tx => tx.type === 'charge');

  const formatCurrency = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(value);
  
  const handleConvert = async () => {
    setIsConverting(true);
    setConversionError(null);
    
    try {
        const rate = await getExchangeRate(data.summary.currency, targetCurrency);
        
        const newTransactions = data.transactions.map(tx => ({
            ...tx,
            amount: tx.amount * rate,
        }));

        const newSummary = {
            totalCredit: data.summary.totalCredit * rate,
            totalDebit: data.summary.totalDebit * rate,
            totalCharges: data.summary.totalCharges * rate,
            netFlow: data.summary.netFlow * rate,
            currency: targetCurrency,
        };

        setConvertedData({
            transactions: newTransactions,
            summary: newSummary,
        });

    } catch (e: any) {
        setConversionError(e.message || "An unknown error occurred during conversion.");
    } finally {
        setIsConverting(false);
    }
  };

  const handleReset = () => {
    setConvertedData(null);
    setConversionError(null);
  };

  const handleDownloadCSV = () => {
    const headers = ['Date', 'Description', 'Amount', 'Type', 'Currency'];
    const csvRows = [
      headers.join(','),
      ...displayData.transactions.map(tx => {
        const description = `"${tx.description.replace(/"/g, '""')}"`; // Handle quotes in description
        return [tx.date, description, tx.amount.toFixed(2), tx.type, displayData.summary.currency].join(',');
      })
    ];
    
    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `transactions-${displayData.summary.currency}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  const handleDownloadPDF = () => {
    if (typeof jspdf === 'undefined' || typeof (jspdf as any).jsPDF === 'undefined') {
        alert("PDF generation library is not loaded.");
        return;
    }
    const { jsPDF } = jspdf;
    const doc = new jsPDF();
    if (typeof (doc as any).autoTable !== 'function') {
        alert("PDF autoTable plugin is not available.");
        return;
    }
    
    doc.setFontSize(20);
    doc.text(`Bank Statement Analysis (${displayData.summary.currency})`, 14, 22);
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Analysis generated on: ${new Date().toLocaleDateString()}`, 14, 28);
    
    const summaryData = [
        ['Total Credit', formatCurrency(displayData.summary.totalCredit)],
        ['Total Debit', formatCurrency(displayData.summary.totalDebit)],
        ['Total Charges', formatCurrency(displayData.summary.totalCharges)],
        ['Net Flow', formatCurrency(displayData.summary.netFlow)],
    ];

    (doc as any).autoTable({
        startY: 35,
        head: [['Summary', 'Amount']],
        body: summaryData,
        theme: 'striped',
        headStyles: { fillColor: [38, 44, 58] },
    });

    let lastY = (doc as any).lastAutoTable?.finalY;

    if (typeof lastY === 'undefined') {
      alert('Could not generate PDF. The autoTable plugin may have failed.');
      console.error('jsPDF lastAutoTable.finalY is undefined after drawing the first table.');
      return;
    }

    const createTransactionTable = (title: string, txs: Transaction[], color: [number, number, number]) => {
      if (txs.length > 0) {
        lastY += 10;
        // Basic check to prevent title orphan
        if (lastY > 270) {
            doc.addPage();
            lastY = 20; 
        }
        doc.setFontSize(14);
        doc.setTextColor(40);
        doc.text(title, 14, lastY);

        (doc as any).autoTable({
          startY: lastY + 2,
          head: [['Date', 'Description', 'Amount']],
          body: txs.map(tx => [tx.date, tx.description, formatCurrency(tx.amount)]),
          theme: 'grid',
          headStyles: { fillColor: color },
        });
        lastY = (doc as any).lastAutoTable.finalY;
      }
    };

    createTransactionTable('Credits / Deposits', creditTxs, [22, 163, 74]);
    createTransactionTable('Debits / Withdrawals', debitTxs, [220, 38, 38]);
    createTransactionTable('Bank Charges', chargeTxs, [217, 119, 6]);

    doc.save(`analysis-report-${displayData.summary.currency}.pdf`);
  };

  return (
    <div className="space-y-8 mt-8">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <h2 className="text-3xl font-bold text-slate-900">
            Analysis Result <span className="text-cyan-400 text-2xl">({currency})</span>
        </h2>
        <div className="flex flex-col sm:flex-row gap-2">
            <button
                onClick={handleDownloadPDF}
                className="px-5 py-2.5 bg-rose-700 text-white text-sm font-bold rounded-lg hover:bg-rose-600 transition-colors duration-300 flex items-center justify-center shadow-md"
            >
                <FileIcon />
                Download as PDF
            </button>
            <button
                onClick={handleDownloadCSV}
                className="px-5 py-2.5 bg-slate-700 text-white text-sm font-bold rounded-lg hover:bg-slate-600 transition-colors duration-300 flex items-center justify-center shadow-md"
            >
                <DownloadIcon />
                Download as CSV
            </button>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-200">
        <h3 className="text-xl font-bold text-slate-900 mb-4">Currency Conversion</h3>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
            <div className="flex-1">
                <label htmlFor="target-currency" className="block text-sm font-medium text-slate-500 mb-1">Convert From <strong className="text-slate-800">{data.summary.currency}</strong> To</label>
                <select 
                    id="target-currency"
                    value={targetCurrency}
                    onChange={(e) => setTargetCurrency(e.target.value)}
                    disabled={isConverting}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg text-slate-800 h-11 px-3 focus:ring-cyan-500 focus:border-cyan-500"
                >
                    {Object.entries(currencies).map(([code, name]) => (
                        <option key={code} value={code}>{code} - {name}</option>
                    ))}
                </select>
            </div>
            <div className="self-end">
                {convertedData ? (
                     <button
                        onClick={handleReset}
                        className="px-6 py-2.5 h-11 bg-slate-500 text-white text-sm font-bold rounded-lg hover:bg-slate-600 transition-colors duration-300 flex items-center justify-center shadow-md w-full sm:w-auto"
                    >
                        Reset View
                    </button>
                ) : (
                    <button
                        onClick={handleConvert}
                        disabled={isConverting || data.summary.currency === targetCurrency}
                        className="px-6 py-2.5 h-11 bg-cyan-600 text-white text-sm font-bold rounded-lg hover:bg-cyan-500 disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors duration-300 flex items-center justify-center shadow-lg w-full sm:w-auto"
                    >
                         {isConverting ? (
                            <>
                                <svg className="animate-spin -ml-1 mr-2 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                <span>Converting...</span>
                            </>
                        ) : (
                            <span>Convert</span>
                        )}
                    </button>
                )}
            </div>
        </div>
        {conversionError && <div className="mt-4"><ErrorDisplay message={conversionError} /></div>}
      </div>
      
      <div>
        <h3 className="text-2xl font-bold text-slate-800 mb-4">Summary</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <SummaryCard title="Total Credit" value={summary.totalCredit} currency={currency} icon={<ArrowUpIcon />} colorClass="bg-green-500/80" />
          <SummaryCard title="Total Debit" value={summary.totalDebit} currency={currency} icon={<ArrowDownIcon />} colorClass="bg-red-500/80" />
          <SummaryCard title="Total Charges" value={summary.totalCharges} currency={currency} icon={<ExclamationIcon />} colorClass="bg-yellow-500/80" />
          <SummaryCard title="Net Flow" value={summary.netFlow} currency={currency} icon={<ChartBarIcon />} colorClass={summary.netFlow >= 0 ? "bg-cyan-500/80" : "bg-purple-500/80"} />
        </div>
      </div>
      
      <div className="flex flex-col lg:flex-row gap-8">
        <TransactionTable title="Credits / Deposits" transactions={creditTxs} currency={currency} icon={<ArrowUpIcon />} colorClass="bg-green-500/80" />
        <TransactionTable title="Debits / Withdrawals" transactions={debitTxs} currency={currency} icon={<ArrowDownIcon />} colorClass="bg-red-500/80" />
      </div>

      {chargeTxs.length > 0 && (
         <div className="flex justify-center">
            <div className="w-full lg:w-1/2">
                <TransactionTable title="Bank Charges" transactions={chargeTxs} currency={currency} icon={<ExclamationIcon />} colorClass="bg-yellow-500/80" />
            </div>
         </div>
      )}
    </div>
  );
};

export default AnalysisResult;