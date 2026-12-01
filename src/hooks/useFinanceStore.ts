import { useState, useEffect, useMemo } from 'react';
import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { ExpenseItem, InvestmentMonth, PayrollConfig } from '../types/finance';
import { initialPayroll } from '../data/defaultData';

const LEGACY_KEYS = [
  'fluxofin_payroll_v1',
  'fluxofin_expenses_v1',
  'fluxofin_investments_v1',
];

function clampNonNegative(val: unknown): number {
  const num = Number(val);
  return Number.isFinite(num) && num >= 0 ? num : 0;
}

function clampInt(val: unknown, min: number, max: number, fallback: number): number {
  const num = Math.trunc(Number(val));
  if (!Number.isFinite(num) || num < min || num > max) return fallback;
  return num;
}

function safeStr(val: unknown, maxLen: number, fallback = ''): string {
  if (typeof val !== 'string') return fallback;
  return val.trim().slice(0, maxLen);
}

export function useFinanceStore(
  userId: string | null,
  isAuthReady: boolean,
  month: number,
  year: number
) {
  const [payroll, setPayroll] = useState<PayrollConfig>(initialPayroll);
  const [payrollExists, setPayrollExists] = useState(false);
  const [allExpenses, setAllExpenses] = useState<ExpenseItem[]>([]);
  const [investments, setInvestments] = useState<InvestmentMonth[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    try {
      LEGACY_KEYS.forEach((key) => localStorage.removeItem(key));
    } catch {
      // ignora em modo privado
    }
  }, []);

  useEffect(() => {
    if (!isAuthReady || !userId) {
      setPayroll(initialPayroll);
      setPayrollExists(false);
      setAllExpenses([]);
      setInvestments([]);
      setLoadingData(false);
      return;
    }

    setLoadingData(true);
    let payrollLoaded = false;
    let expensesLoaded = false;
    let investmentsLoaded = false;

    const markLoaded = () => {
      if (payrollLoaded && expensesLoaded && investmentsLoaded) {
        setLoadingData(false);
      }
    };

    const payrollPath = `users/${userId}/payroll/config`;
    const unsubPayroll = onSnapshot(
      doc(db, 'users', userId, 'payroll', 'config'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setPayroll({
            grossSalary: clampNonNegative(data.grossSalary),
            inssDiscount: clampNonNegative(data.inssDiscount),
            mealAllowanceDiscount: clampNonNegative(data.mealAllowanceDiscount),
            otherDiscounts: clampNonNegative(data.otherDiscounts),
            advanceAmount: clampNonNegative(data.advanceAmount),
            salaryPayDay: clampInt(data.salaryPayDay, 1, 31, 5),
            advancePayDay: clampInt(data.advancePayDay, 1, 31, 20),
          });
          setPayrollExists(true);
        } else {
          setPayroll(initialPayroll);
          setPayrollExists(false);
        }
        payrollLoaded = true;
        markLoaded();
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, payrollPath);
      }
    );

    const expensesPath = `users/${userId}/expenses`;
    const expensesQuery = query(
      collection(db, 'users', userId, 'expenses'),
      where('userId', '==', userId)
    );
    const unsubExpenses = onSnapshot(
      expensesQuery,
      (snapshot) => {
        const list: ExpenseItem[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            cycle: data.cycle === 'advance' ? 'advance' : 'salary',
            date: safeStr(data.date, 10),
            monthRef: clampInt(data.monthRef, 1, 12, month),
            yearRef: clampInt(data.yearRef, 2000, 2100, year),
            description: safeStr(data.description, 150),
            category: safeStr(data.category, 100, 'Outros'),
            amount: clampNonNegative(data.amount),
            paidAmount: clampNonNegative(data.paidAmount),
            status: data.status === 'paid' ? 'paid' : 'pending',
            isPrincipal: Boolean(data.isPrincipal),
            installmentCurrent:
              typeof data.installmentCurrent === 'number'
                ? data.installmentCurrent
                : undefined,
            installmentTotal:
              typeof data.installmentTotal === 'number'
                ? data.installmentTotal
                : undefined,
            notes: typeof data.notes === 'string' ? data.notes : undefined,
          };
        });
        setAllExpenses(list);
        expensesLoaded = true;
        markLoaded();
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, expensesPath);
      }
    );

    const investmentsPath = `users/${userId}/investments`;
    const investmentsQuery = query(
      collection(db, 'users', userId, 'investments'),
      where('userId', '==', userId)
    );
    const unsubInvestments = onSnapshot(
      investmentsQuery,
      (snapshot) => {
        const list: InvestmentMonth[] = snapshot.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              yearRef: clampInt(data.yearRef, 2000, 2100, year),
              monthNumber: clampInt(data.monthNumber, 1, 12, 1),
              monthLabel: safeStr(data.monthLabel, 40),
              targetContribution: clampNonNegative(data.targetContribution),
              realContribution: clampNonNegative(data.realContribution),
              estimatedReturnRate: clampNonNegative(data.estimatedReturnRate),
              accumulatedBalance: clampNonNegative(data.accumulatedBalance),
              status:
                data.status === 'completed'
                  ? ('completed' as const)
                  : ('pending' as const),
            };
          })
          .sort((a, b) => {
            const yearDiff = (a.yearRef || 0) - (b.yearRef || 0);
            if (yearDiff !== 0) return yearDiff;
            return (a.monthNumber || 0) - (b.monthNumber || 0);
          });
        setInvestments(list);
        investmentsLoaded = true;
        markLoaded();
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, investmentsPath);
      }
    );

    return () => {
      unsubPayroll();
      unsubExpenses();
      unsubInvestments();
    };
  }, [userId, isAuthReady, month, year]);

  const expenses = useMemo(
    () =>
      allExpenses.filter(
        (e) => (e.monthRef || month) === month && (e.yearRef || year) === year
      ),
    [allExpenses, month, year]
  );

  const monthlyExpenses = useMemo(() => {
    const map: Record<number, number> = {};
    allExpenses.forEach((e) => {
      if ((e.yearRef || year) === year && e.monthRef) {
        map[e.monthRef] = (map[e.monthRef] || 0) + e.amount;
      }
    });
    return map;
  }, [allExpenses, year]);

  const monthlyBreakdown = useMemo(() => {
    const map: Record<
      number,
      { total: number; paid: number; pending: number; salary: number; advance: number }
    > = {};
    allExpenses.forEach((e) => {
      if ((e.yearRef || year) === year && e.monthRef) {
        if (!map[e.monthRef]) {
          map[e.monthRef] = { total: 0, paid: 0, pending: 0, salary: 0, advance: 0 };
        }
        const entry = map[e.monthRef];
        entry.total += e.amount;
        const paidVal =
          e.status === 'paid'
            ? e.paidAmount !== undefined
              ? Math.min(e.amount, e.paidAmount)
              : e.amount
            : 0;
        entry.paid += paidVal;
        entry.pending += Math.max(0, e.amount - paidVal);
        if (e.cycle === 'advance') {
          entry.advance += e.amount;
        } else {
          entry.salary += e.amount;
        }
      }
    });
    return map;
  }, [allExpenses, year]);

  const addExpense = async (item: Omit<ExpenseItem, 'id'>) => {
    if (!userId) return;
    setActionError(null);
    const description = safeStr(item.description, 150);
    if (!description) {
      setActionError('Informe a descrição da conta.');
      return;
    }

    const docRef = doc(collection(db, 'users', userId, 'expenses'));
    const path = `users/${userId}/expenses/${docRef.id}`;
    const amount = clampNonNegative(item.amount);
    const status = item.status === 'paid' ? 'paid' : 'pending';
    const paidAmount =
      item.paidAmount !== undefined
        ? clampNonNegative(item.paidAmount)
        : status === 'paid'
        ? amount
        : 0;

    const payload: Record<string, unknown> = {
      userId,
      cycle: item.cycle === 'advance' ? 'advance' : 'salary',
      date: safeStr(item.date, 10),
      monthRef: clampInt(item.monthRef ?? month, 1, 12, month),
      yearRef: clampInt(item.yearRef ?? year, 2000, 2100, year),
      description,
      category: safeStr(item.category, 100, 'Outros') || 'Outros',
      amount,
      paidAmount,
      status,
      isPrincipal: Boolean(item.isPrincipal),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    if (item.installmentCurrent && item.installmentCurrent >= 1) {
      payload.installmentCurrent = Math.trunc(item.installmentCurrent);
    }
    if (item.installmentTotal && item.installmentTotal >= 1) {
      payload.installmentTotal = Math.trunc(item.installmentTotal);
    }
    const notes = safeStr(item.notes, 300);
    if (notes) {
      payload.notes = notes;
    }

    try {
      await setDoc(docRef, payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const updateExpense = async (id: string, updated: Partial<ExpenseItem>) => {
    if (!userId) return;
    setActionError(null);
    const existing = allExpenses.find((e) => e.id === id);
    if (!existing) return;

    const merged = { ...existing, ...updated };
    const description = safeStr(merged.description, 150);
    if (!description) {
      setActionError('Informe a descrição da conta.');
      return;
    }

    const path = `users/${userId}/expenses/${id}`;
    const amount = clampNonNegative(merged.amount);
    const status = merged.status === 'paid' ? 'paid' : 'pending';
    const paidAmount =
      merged.paidAmount !== undefined
        ? clampNonNegative(merged.paidAmount)
        : status === 'paid'
        ? amount
        : 0;

    const payload: Record<string, unknown> = {
      cycle: merged.cycle === 'advance' ? 'advance' : 'salary',
      date: safeStr(merged.date, 10),
      monthRef: clampInt(merged.monthRef ?? month, 1, 12, month),
      yearRef: clampInt(merged.yearRef ?? year, 2000, 2100, year),
      description,
      category: safeStr(merged.category, 100, 'Outros') || 'Outros',
      amount,
      paidAmount,
      status,
      isPrincipal: Boolean(merged.isPrincipal),
      updatedAt: serverTimestamp(),
    };

    if (merged.installmentCurrent && merged.installmentCurrent >= 1) {
      payload.installmentCurrent = Math.trunc(merged.installmentCurrent);
    } else if (existing.installmentCurrent !== undefined) {
      payload.installmentCurrent = deleteField();
    }

    if (merged.installmentTotal && merged.installmentTotal >= 1) {
      payload.installmentTotal = Math.trunc(merged.installmentTotal);
    } else if (existing.installmentTotal !== undefined) {
      payload.installmentTotal = deleteField();
    }

    const notes = safeStr(merged.notes, 300);
    if (notes) {
      payload.notes = notes;
    } else if (existing.notes !== undefined) {
      payload.notes = deleteField();
    }

    try {
      await updateDoc(doc(db, 'users', userId, 'expenses', id), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const deleteExpense = async (id: string) => {
    if (!userId) return;
    setActionError(null);
    const path = `users/${userId}/expenses/${id}`;
    try {
      await deleteDoc(doc(db, 'users', userId, 'expenses', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const toggleExpenseStatus = async (id: string) => {
    if (!userId) return;
    setActionError(null);
    const existing = allExpenses.find((e) => e.id === id);
    if (!existing) return;

    const newStatus = existing.status === 'pending' ? 'paid' : 'pending';
    const newPaidAmount = newStatus === 'paid' ? existing.amount : 0;
    const path = `users/${userId}/expenses/${id}`;

    try {
      await updateDoc(doc(db, 'users', userId, 'expenses', id), {
        status: newStatus,
        paidAmount: newPaidAmount,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const togglePrincipal = async (id: string) => {
    if (!userId) return;
    setActionError(null);
    const existing = allExpenses.find((e) => e.id === id);
    if (!existing) return;

    const path = `users/${userId}/expenses/${id}`;
    try {
      await updateDoc(doc(db, 'users', userId, 'expenses', id), {
        isPrincipal: !existing.isPrincipal,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const updatePayroll = async (newConfig: PayrollConfig) => {
    if (!userId) return;
    setActionError(null);
    const path = `users/${userId}/payroll/config`;
    const ref = doc(db, 'users', userId, 'payroll', 'config');

    const fields = {
      grossSalary: clampNonNegative(newConfig.grossSalary),
      inssDiscount: clampNonNegative(newConfig.inssDiscount),
      mealAllowanceDiscount: clampNonNegative(newConfig.mealAllowanceDiscount),
      otherDiscounts: clampNonNegative(newConfig.otherDiscounts),
      advanceAmount: clampNonNegative(newConfig.advanceAmount),
      salaryPayDay: clampInt(newConfig.salaryPayDay, 1, 31, 5),
      advancePayDay: clampInt(newConfig.advancePayDay, 1, 31, 20),
      updatedAt: serverTimestamp(),
    };

    try {
      if (payrollExists) {
        await updateDoc(ref, fields);
      } else {
        await setDoc(ref, {
          userId,
          ...fields,
          createdAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const initInvestmentsYear = async (targetYear: number) => {
    if (!userId) return;
    setActionError(null);
    const safeYear = clampInt(targetYear, 2000, 2100, year);
    const path = `users/${userId}/investments`;

    try {
      const batch = writeBatch(db);
      let hasCreates = false;

      for (let m = 1; m <= 12; m++) {
        const docId = `inv_${safeYear}_${String(m).padStart(2, '0')}`;
        const alreadyExists = investments.some(
          (i) => i.id === docId || (i.yearRef === safeYear && i.monthNumber === m)
        );
        if (alreadyExists) continue;

        hasCreates = true;
        const label = `${String(m).padStart(2, '0')}/${safeYear}`;
        batch.set(doc(db, 'users', userId, 'investments', docId), {
          userId,
          yearRef: safeYear,
          monthNumber: m,
          monthLabel: label,
          targetContribution: 0,
          realContribution: 0,
          estimatedReturnRate: 1.05,
          accumulatedBalance: 0,
          status: 'pending',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      if (hasCreates) {
        await batch.commit();
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const addInvestment = async (
    item: Omit<InvestmentMonth, 'id' | 'accumulatedBalance'>
  ) => {
    if (!userId) return;
    setActionError(null);
    const safeYear = clampInt(item.yearRef ?? year, 2000, 2100, year);
    const safeMonth = clampInt(item.monthNumber ?? month, 1, 12, month);
    const monthLabel =
      safeStr(item.monthLabel, 40) ||
      `${String(safeMonth).padStart(2, '0')}/${safeYear}`;
    const realContribution = clampNonNegative(item.realContribution);
    const targetContribution = clampNonNegative(item.targetContribution);
    const status =
      realContribution > 0 || item.status === 'completed' ? 'completed' : 'pending';

    const docRef = doc(collection(db, 'users', userId, 'investments'));
    const path = `users/${userId}/investments/${docRef.id}`;

    try {
      await setDoc(docRef, {
        userId,
        yearRef: safeYear,
        monthNumber: safeMonth,
        monthLabel,
        targetContribution,
        realContribution,
        estimatedReturnRate: Math.min(100, clampNonNegative(item.estimatedReturnRate || 1.05)),
        accumulatedBalance: realContribution,
        status,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const updateInvestment = async (id: string, updated: Partial<InvestmentMonth>) => {
    if (!userId) return;
    setActionError(null);
    const existing = investments.find((inv) => inv.id === id);
    if (!existing) return;

    const merged = { ...existing, ...updated };
    const path = `users/${userId}/investments/${id}`;

    try {
      await updateDoc(doc(db, 'users', userId, 'investments', id), {
        targetContribution: clampNonNegative(merged.targetContribution),
        realContribution: clampNonNegative(merged.realContribution),
        estimatedReturnRate: Math.min(100, clampNonNegative(merged.estimatedReturnRate)),
        accumulatedBalance: clampNonNegative(merged.accumulatedBalance),
        status: merged.status === 'completed' ? 'completed' : 'pending',
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const deleteInvestment = async (id: string) => {
    if (!userId) return;
    setActionError(null);
    const path = `users/${userId}/investments/${id}`;
    try {
      await deleteDoc(doc(db, 'users', userId, 'investments', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const clearMonthExpenses = async () => {
    if (!userId || expenses.length === 0) return;
    setActionError(null);
    const path = `users/${userId}/expenses`;
    try {
      const batch = writeBatch(db);
      expenses.slice(0, 450).forEach((exp) => {
        batch.delete(doc(db, 'users', userId, 'expenses', exp.id));
      });
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const importExpensesBatch = async (newItems: ExpenseItem[]) => {
    if (!userId || newItems.length === 0) return;
    setActionError(null);
    const path = `users/${userId}/expenses`;

    try {
      const batch = writeBatch(db);
      newItems.slice(0, 400).forEach((item) => {
        const description = safeStr(item.description, 150);
        if (!description) return;
        const docRef = doc(collection(db, 'users', userId, 'expenses'));
        const amount = clampNonNegative(item.amount);
        const status = item.status === 'paid' ? 'paid' : 'pending';
        const paidAmount =
          item.paidAmount !== undefined
            ? clampNonNegative(item.paidAmount)
            : status === 'paid'
            ? amount
            : 0;

        batch.set(docRef, {
          userId,
          cycle: item.cycle === 'advance' ? 'advance' : 'salary',
          date: safeStr(item.date, 10),
          monthRef: month,
          yearRef: year,
          description,
          category: safeStr(item.category, 100, 'Outros') || 'Outros',
          amount,
          paidAmount,
          status,
          isPrincipal: Boolean(item.isPrincipal),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const netSalary =
    payroll.grossSalary -
    payroll.inssDiscount -
    payroll.mealAllowanceDiscount -
    payroll.otherDiscounts;

  const salaryExpenses = expenses.filter((e) => e.cycle === 'salary');
  const salaryTotal = salaryExpenses.reduce((sum, e) => sum + e.amount, 0);
  const salaryPaid = salaryExpenses
    .filter((e) => e.status === 'paid')
    .reduce(
      (sum, e) => sum + (e.paidAmount !== undefined ? e.paidAmount : e.amount),
      0
    );
  const salaryPending = salaryTotal - salaryPaid;
  const salaryFree = netSalary - salaryTotal;

  const advanceExpenses = expenses.filter((e) => e.cycle === 'advance');
  const advanceTotal = advanceExpenses.reduce((sum, e) => sum + e.amount, 0);
  const advancePaid = advanceExpenses
    .filter((e) => e.status === 'paid')
    .reduce(
      (sum, e) => sum + (e.paidAmount !== undefined ? e.paidAmount : e.amount),
      0
    );
  const advancePending = advanceTotal - advancePaid;
  const advanceFree = payroll.advanceAmount - advanceTotal;

  const totalExpenses = salaryTotal + advanceTotal;
  const totalPaid = salaryPaid + advancePaid;
  const totalPending = salaryPending + advancePending;
  const totalIncome = netSalary + payroll.advanceAmount;
  const overallFree = totalIncome - totalExpenses;

  const totalInvested = investments.reduce(
    (sum, inv) => sum + (inv.realContribution || 0),
    0
  );
  const totalProjectedInvested = investments.reduce(
    (sum, inv) => sum + (inv.targetContribution || 0),
    0
  );

  return {
    payroll,
    expenses,
    investments,
    monthlyExpenses,
    monthlyBreakdown,
    salaryExpenses,
    advanceExpenses,
    loadingData,
    actionError,
    dismissError: () => setActionError(null),
    totals: {
      netSalary,
      salaryTotal,
      salaryPaid,
      salaryPending,
      salaryFree,
      advanceAmount: payroll.advanceAmount,
      advanceTotal,
      advancePaid,
      advancePending,
      advanceFree,
      totalIncome,
      totalExpenses,
      totalPaid,
      totalPending,
      overallFree,
      totalInvested,
      totalProjectedInvested,
    },
    actions: {
      addExpense,
      updateExpense,
      deleteExpense,
      toggleExpenseStatus,
      togglePrincipal,
      updatePayroll,
      initInvestmentsYear,
      addInvestment,
      updateInvestment,
      deleteInvestment,
      clearMonthExpenses,
      importExpensesBatch,
    },
  };
}
