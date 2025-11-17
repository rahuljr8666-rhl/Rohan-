import React, { useState, useMemo } from 'react';
import { Transaction } from '../types';

interface TransactionTableProps {
  title: string;
  transactions: Transaction[];
  currency: string;
  icon: React.ReactNode;
  colorClass: string;
}

type SortableKey = 'date' | 'description' | 'amount';

const SearchIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
);

const SortArrow = ({ direction }: { direction: 'ascending' | 'descending' }) => (
    <svg className="w-4 h-4 ml-1 text-slate-500" aria-hidden="true" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
      {direction === 'ascending' ? (
        <path d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" />
      ) : (
        <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
      )}
    </svg>
);

const TransactionTable: React.FC<TransactionTableProps> = ({ title, transactions, currency, icon, colorClass }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: SortableKey; direction: 'ascending' | 'descending' }>({ key: 'date', direction: 'descending' });

  const filteredTransactions = transactions.filter(tx =>
    tx.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const sortedTransactions = useMemo(() => {
    let sortableItems = [...filteredTransactions];
    if (sortConfig.key) {
      sortableItems.sort((a, b) => {
        const valA = a[sortConfig.key];
        const valB = b[sortConfig.key];

        let comparison = 0;
        if (typeof valA === 'number' && typeof valB === 'number') {
          comparison = valA - valB;
        } else if (typeof valA === 'string' && typeof valB === 'string') {
          // Use localeCompare for proper string sorting
          comparison = valA.localeCompare(valB, undefined, { sensitivity: 'base' });
        }
        
        return sortConfig.direction === 'ascending' ? comparison : -comparison;
      });
    }
    return sortableItems;
  }, [filteredTransactions, sortConfig]);

  const requestSort = (key: SortableKey) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  const getHeaderClass = (key: SortableKey) => {
    return `py-2 pr-2 text-sm font-semibold text-slate-500 ${sortConfig.key === key ? 'text-cyan-600' : ''}`;
  }

  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-200 flex-1 min-w-[300px] flex flex-col">
      <div className="flex items-center mb-4">
        <div className={`p-2 rounded-full mr-3 ${colorClass}`}>
            {icon}
        </div>
        <h3 className="text-xl font-bold text-slate-900">{title}</h3>
      </div>
      
      {transactions.length > 0 && (
        <div className="relative mb-4">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <SearchIcon />
            </span>
            <input
                type="text"
                placeholder="Search descriptions..."
                aria-label={`Search ${title}`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg text-slate-700 h-10 pl-10 pr-3 focus:ring-cyan-500 focus:border-cyan-500"
            />
        </div>
      )}

      <div className="overflow-auto max-h-96 flex-grow">
        {sortedTransactions.length > 0 ? (
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-200">
                <th className={getHeaderClass('date')}>
                    <button onClick={() => requestSort('date')} className="flex items-center w-full text-left hover:text-slate-800 transition-colors">
                        Date
                        {sortConfig.key === 'date' && <SortArrow direction={sortConfig.direction} />}
                    </button>
                </th>
                <th className={getHeaderClass('description')}>
                    <button onClick={() => requestSort('description')} className="flex items-center w-full text-left hover:text-slate-800 transition-colors">
                        Description
                        {sortConfig.key === 'description' && <SortArrow direction={sortConfig.direction} />}
                    </button>
                </th>
                <th className={getHeaderClass('amount')}>
                    <button onClick={() => requestSort('amount')} className="flex items-center w-full text-right justify-end hover:text-slate-800 transition-colors">
                        Amount
                        {sortConfig.key === 'amount' && <SortArrow direction={sortConfig.direction} />}
                    </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedTransactions.map((tx, index) => (
                <tr key={index} className="border-b border-slate-200 last:border-b-0">
                  <td className="py-3 pr-2 text-slate-500 font-mono whitespace-nowrap">{tx.date}</td>
                  <td className="py-3 pr-2 text-slate-800">{tx.description}</td>
                  <td className={`py-3 text-right font-mono ${colorClass.replace('bg-', 'text-').replace('/80', '-600')}`}>
                    {new Intl.NumberFormat('en-US', { style: 'currency', currency: currency }).format(tx.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-center text-slate-400 py-8">
            {transactions.length > 0 ? 'No matching transactions found.' : 'No transactions found.'}
          </p>
        )}
      </div>
    </div>
  );
};

export default TransactionTable;
