'use client';

import { useState, useEffect } from 'react';
import { Plus, Trash2, DollarSign, Users, TrendingUp, UserPlus } from 'lucide-react';

interface Person {
  id: string;
  name: string;
  color: string;
}

interface Expense {
  id: string;
  description: string;
  amount: number;
  date: string;
  paidBy: string;
  owedBy: string[];
}

const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2'];

export default function Home() {
  const [people, setPeople] = useState<Person[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [newPersonName, setNewPersonName] = useState('');
  const [newExpense, setNewExpense] = useState({
    description: '',
    amount: '',
    paidBy: '',
    owedBy: [] as string[],
  });
  const [showAddPerson, setShowAddPerson] = useState(false);
  const [showAddExpense, setShowAddExpense] = useState(false);

  useEffect(() => {
    const savedPeople = localStorage.getItem('people');
    const savedExpenses = localStorage.getItem('expenses');
    if (savedPeople) setPeople(JSON.parse(savedPeople));
    if (savedExpenses) setExpenses(JSON.parse(savedExpenses));
  }, []);

  useEffect(() => {
    localStorage.setItem('people', JSON.stringify(people));
  }, [people]);

  useEffect(() => {
    localStorage.setItem('expenses', JSON.stringify(expenses));
  }, [expenses]);

  const addPerson = () => {
    if (!newPersonName.trim()) return;
    const newPerson: Person = {
      id: Date.now().toString(),
      name: newPersonName,
      color: colors[people.length % colors.length],
    };
    setPeople([...people, newPerson]);
    setNewPersonName('');
    setShowAddPerson(false);
  };

  const removePerson = (id: string) => {
    setPeople(people.filter(p => p.id !== id));
    setExpenses(expenses.filter(e => e.paidBy !== id && !e.owedBy.includes(id)));
  };

  const addExpense = () => {
    if (!newExpense.description || !newExpense.amount || !newExpense.paidBy || newExpense.owedBy.length === 0) {
      alert('Please fill all fields');
      return;
    }
    const expense: Expense = {
      id: Date.now().toString(),
      description: newExpense.description,
      amount: parseFloat(newExpense.amount),
      date: new Date().toISOString(),
      paidBy: newExpense.paidBy,
      owedBy: newExpense.owedBy,
    };
    setExpenses([...expenses, expense]);
    setNewExpense({ description: '', amount: '', paidBy: '', owedBy: [] });
    setShowAddExpense(false);
  };

  const removeExpense = (id: string) => {
    setExpenses(expenses.filter(e => e.id !== id));
  };

  const toggleOwedBy = (personId: string) => {
    if (newExpense.owedBy.includes(personId)) {
      setNewExpense({
        ...newExpense,
        owedBy: newExpense.owedBy.filter(id => id !== personId),
      });
    } else {
      setNewExpense({
        ...newExpense,
        owedBy: [...newExpense.owedBy, personId],
      });
    }
  };

  const calculateBalances = () => {
    const balances: { [key: string]: number } = {};
    people.forEach(p => balances[p.id] = 0);

    expenses.forEach(expense => {
      const perPerson = expense.amount / expense.owedBy.length;
      expense.owedBy.forEach(personId => {
        if (personId === expense.paidBy) {
          balances[personId] += expense.amount - perPerson;
        } else {
          balances[personId] -= perPerson;
          balances[expense.paidBy] += perPerson;
        }
      });
    });

    return balances;
  };

  const balances = calculateBalances();

  const getSettlements = () => {
    const settlements: { from: string; to: string; amount: number }[] = [];
    const balancesCopy = { ...balances };

    const debtors = Object.entries(balancesCopy)
      .filter(([_, amount]) => amount < 0)
      .map(([id, amount]) => ({ id, amount: Math.abs(amount) }))
      .sort((a, b) => b.amount - a.amount);

    const creditors = Object.entries(balancesCopy)
      .filter(([_, amount]) => amount > 0)
      .map(([id, amount]) => ({ id, amount }))
      .sort((a, b) => b.amount - a.amount);

    let i = 0, j = 0;
    while (i < debtors.length && j < creditors.length) {
      const debt = debtors[i];
      const credit = creditors[j];
      const amount = Math.min(debt.amount, credit.amount);

      settlements.push({
        from: debt.id,
        to: credit.id,
        amount: Math.round(amount * 100) / 100,
      });

      debt.amount -= amount;
      credit.amount -= amount;

      if (debt.amount === 0) i++;
      if (credit.amount === 0) j++;
    }

    return settlements;
  };

  const settlements = getSettlements();

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-6xl mx-auto">
        <header className="text-center mb-8 pt-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Expense Tracker</h1>
          <p className="text-gray-600">Track expenses and settle up with friends</p>
        </header>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <DollarSign className="text-green-500" size={24} />
                <span className="text-gray-600 font-medium">Total Expenses</span>
              </div>
            </div>
            <p className="text-3xl font-bold text-gray-800">${totalExpenses.toFixed(2)}</p>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Users className="text-blue-500" size={24} />
                <span className="text-gray-600 font-medium">People</span>
              </div>
            </div>
            <p className="text-3xl font-bold text-gray-800">{people.length}</p>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <TrendingUp className="text-purple-500" size={24} />
                <span className="text-gray-600 font-medium">Transactions</span>
              </div>
            </div>
            <p className="text-3xl font-bold text-gray-800">{expenses.length}</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-gray-800">People</h2>
              <button
                onClick={() => setShowAddPerson(!showAddPerson)}
                className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 flex items-center gap-2"
              >
                <UserPlus size={20} />
                Add Person
              </button>
            </div>

            {showAddPerson && (
              <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                <input
                  type="text"
                  value={newPersonName}
                  onChange={(e) => setNewPersonName(e.target.value)}
                  placeholder="Name"
                  className="w-full p-2 border rounded mb-2"
                  onKeyPress={(e) => e.key === 'Enter' && addPerson()}
                />
                <div className="flex gap-2">
                  <button
                    onClick={addPerson}
                    className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 flex-1"
                  >
                    Add
                  </button>
                  <button
                    onClick={() => setShowAddPerson(false)}
                    className="bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-2">
              {people.map(person => (
                <div
                  key={person.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
                      style={{ backgroundColor: person.color }}
                    >
                      {person.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">{person.name}</p>
                      <p className={`text-sm ${balances[person.id] >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {balances[person.id] >= 0 ? '+' : ''}${balances[person.id]?.toFixed(2) || '0.00'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => removePerson(person.id)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              ))}
              {people.length === 0 && (
                <p className="text-gray-500 text-center py-8">No people added yet</p>
              )}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-gray-800">Expenses</h2>
              <button
                onClick={() => setShowAddExpense(!showAddExpense)}
                className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 flex items-center gap-2"
                disabled={people.length === 0}
              >
                <Plus size={20} />
                Add Expense
              </button>
            </div>

            {showAddExpense && (
              <div className="mb-4 p-4 bg-gray-50 rounded-lg space-y-3">
                <input
                  type="text"
                  value={newExpense.description}
                  onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })}
                  placeholder="Description"
                  className="w-full p-2 border rounded"
                />
                <input
                  type="number"
                  value={newExpense.amount}
                  onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })}
                  placeholder="Amount"
                  className="w-full p-2 border rounded"
                  step="0.01"
                />
                <select
                  value={newExpense.paidBy}
                  onChange={(e) => setNewExpense({ ...newExpense, paidBy: e.target.value })}
                  className="w-full p-2 border rounded"
                >
                  <option value="">Who paid?</option>
                  {people.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
                <div>
                  <p className="text-sm text-gray-600 mb-2">Split between:</p>
                  <div className="flex flex-wrap gap-2">
                    {people.map(person => (
                      <button
                        key={person.id}
                        onClick={() => toggleOwedBy(person.id)}
                        className={`px-3 py-1 rounded-full text-sm ${
                          newExpense.owedBy.includes(person.id)
                            ? 'bg-blue-500 text-white'
                            : 'bg-gray-200 text-gray-700'
                        }`}
                      >
                        {person.name}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={addExpense}
                    className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 flex-1"
                  >
                    Add Expense
                  </button>
                  <button
                    onClick={() => setShowAddExpense(false)}
                    className="bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-2 max-h-96 overflow-y-auto">
              {expenses.map(expense => {
                const payer = people.find(p => p.id === expense.paidBy);
                const perPerson = expense.amount / expense.owedBy.length;
                return (
                  <div
                    key={expense.id}
                    className="p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex-1">
                        <p className="font-medium text-gray-800">{expense.description}</p>
                        <p className="text-sm text-gray-600">
                          Paid by <span className="font-medium">{payer?.name}</span>
                        </p>
                        <p className="text-xs text-gray-500">
                          {new Date(expense.date).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-gray-800">${expense.amount.toFixed(2)}</p>
                        <p className="text-xs text-gray-600">${perPerson.toFixed(2)} each</p>
                      </div>
                      <button
                        onClick={() => removeExpense(expense.id)}
                        className="text-red-500 hover:text-red-700 ml-2"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {expense.owedBy.map(id => {
                        const person = people.find(p => p.id === id);
                        return (
                          <span
                            key={id}
                            className="text-xs px-2 py-1 rounded-full text-white"
                            style={{ backgroundColor: person?.color }}
                          >
                            {person?.name}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
              {expenses.length === 0 && (
                <p className="text-gray-500 text-center py-8">No expenses added yet</p>
              )}
            </div>
          </div>
        </div>

        {settlements.length > 0 && (
          <div className="mt-6 bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Settlement Plan</h2>
            <div className="space-y-3">
              {settlements.map((settlement, idx) => {
                const from = people.find(p => p.id === settlement.from);
                const to = people.find(p => p.id === settlement.to);
                return (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-4 bg-gradient-to-r from-red-50 to-green-50 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
                        style={{ backgroundColor: from?.color }}
                      >
                        {from?.name.charAt(0).toUpperCase()}
                      </div>
                      <span className="font-medium">{from?.name}</span>
                    </div>
                    <div className="text-center">
                      <p className="text-gray-600 text-sm">owes</p>
                      <p className="text-xl font-bold text-gray-800">${settlement.amount.toFixed(2)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-medium">{to?.name}</span>
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
                        style={{ backgroundColor: to?.color }}
                      >
                        {to?.name.charAt(0).toUpperCase()}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
