import React, { useState, useEffect } from 'react';
import {
  Box,
  VStack,
  HStack,
  Button,
  FormControl,
  FormLabel,
  Input,
  SimpleGrid,
  Text,
  useToast,
  Card,
  CardBody,
  Heading,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Badge,
  IconButton,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
} from '@chakra-ui/react';
import { AddIcon, EditIcon, ViewIcon, DeleteIcon } from '@chakra-ui/icons';
import { supabase } from '../../config/supabase';
import { useAuth } from '../../contexts/AuthContext';
import MonthYearFilter from '../../components/MonthYearFilter';
import type { SalaryStructure, Payslip } from '../../types';
import { sendNotification, getUserInfo } from '../../utils/notifications';

interface PayrollTabProps {
  employeeId: string;
}

const PayrollTab: React.FC<PayrollTabProps> = ({ employeeId }) => {
  const { currentUser } = useAuth();
  const [salaryStructures, setSalaryStructures] = useState<SalaryStructure[]>([]);
  const [payslips, setPayslips] = useState<Payslip[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const { isOpen: isSalaryOpen, onOpen: onSalaryOpen, onClose: onSalaryClose } = useDisclosure();
  const { isOpen: isPayslipOpen, onOpen: onPayslipOpen, onClose: onPayslipClose } = useDisclosure();
  const toast = useToast();

  const [editingSalaryId, setEditingSalaryId] = useState<string | null>(null);
  const [editingPayslipId, setEditingPayslipId] = useState<string | null>(null);

  const [salaryForm, setSalaryForm] = useState({
    effective_from: '',
    basic_salary: '',
    hra: '',
    special_allowance: '',
    conveyance_allowance: '',
    medical_allowance: '',
    bonus_incentives: '',
    dearness_allowance: '',
    lta: '',
  });

  const [payslipForm, setPayslipForm] = useState({
    gross_salary: 0,
    epf: 0,
    tds: 0,
    professional_tax: 0,
    esi: 0,
    lwf: 0,
    loan_recovery: 0,
    total_deductions: 0,
    net_salary: 0,
    expense_reimbursement: 0,
    total_days_in_month: 0,
    working_days: 0,
    paid_days: 0,
    leaves_taken: 0,
    lop_days: 0,
  });
  const [approvedExpenses, setApprovedExpenses] = useState<{ id: string; title: string; amount: number; category: string }[]>([]);
  const [settledExpenses, setSettledExpenses] = useState<{ id: string; title: string; amount: number; settlement_note: string | null }[]>([]);

  useEffect(() => {
    fetchSalaryStructures();
  }, [employeeId]);

  useEffect(() => {
    fetchPayslips();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [employeeId, selectedMonth, selectedYear]);

  const fetchSalaryStructures = async () => {
    try {
      const { data, error } = await supabase
        .from('salary_structures')
        .select('*')
        .eq('employee_id', employeeId)
        .order('effective_from', { ascending: false });

      if (error) throw error;
      setSalaryStructures(data || []);
    } catch (error: any) {
      console.error('Error fetching salary structures:', error);
    }
  };

  const fetchPayslips = async () => {
    try {
      const { data, error } = await supabase
        .from('payslips')
        .select('*')
        .eq('employee_id', employeeId)
        .eq('month', selectedMonth)
        .eq('year', selectedYear)
        .order('year', { ascending: false })
        .order('month', { ascending: false });

      if (error) throw error;
      setPayslips(data || []);
    } catch (error: any) {
      console.error('Error fetching payslips:', error);
    }
  };

  const handleEditSalary = (salary: SalaryStructure) => {
    setEditingSalaryId(salary.id);
    setSalaryForm({
      effective_from: salary.effective_from,
      basic_salary: salary.basic_salary.toString(),
      hra: salary.hra.toString(),
      special_allowance: salary.special_allowance.toString(),
      conveyance_allowance: salary.conveyance_allowance?.toString() || '0',
      medical_allowance: salary.medical_allowance?.toString() || '0',
      bonus_incentives: salary.bonus_incentives?.toString() || '0',
      dearness_allowance: salary.dearness_allowance?.toString() || '0',
      lta: salary.lta?.toString() || '0',
    });
    onSalaryOpen();
  };

  const handleDeleteSalary = async (salaryId: string) => {
    if (!confirm('Are you sure you want to delete this salary structure?')) return;

    try {
      const { error } = await supabase
        .from('salary_structures')
        .delete()
        .eq('id', salaryId);

      if (error) throw error;

      toast({
        title: 'Salary structure deleted successfully',
        status: 'success',
        duration: 3000,
      });

      fetchSalaryStructures();
    } catch (error: any) {
      toast({
        title: 'Error deleting salary structure',
        description: error.message,
        status: 'error',
        duration: 5000,
      });
    }
  };

  const handleSaveSalaryStructure = async () => {
    if (!currentUser) return;

    setLoading(true);

    try {
      const salaryData = {
        employee_id: employeeId,
        effective_from: salaryForm.effective_from,
        basic_salary: parseFloat(salaryForm.basic_salary),
        hra: parseFloat(salaryForm.hra) || 0,
        special_allowance: parseFloat(salaryForm.special_allowance) || 0,
        conveyance_allowance: parseFloat(salaryForm.conveyance_allowance) || 0,
        medical_allowance: parseFloat(salaryForm.medical_allowance) || 0,
        bonus_incentives: parseFloat(salaryForm.bonus_incentives) || 0,
        dearness_allowance: parseFloat(salaryForm.dearness_allowance) || 0,
        lta: parseFloat(salaryForm.lta) || 0,
        other_allowances: {},
        deductions: {},
        is_active: true,
        created_by: currentUser.id,
      };

      if (editingSalaryId) {
        // Update existing salary structure
        const { error } = await supabase
          .from('salary_structures')
          .update(salaryData)
          .eq('id', editingSalaryId);

        if (error) throw error;

        toast({
          title: 'Salary structure updated successfully',
          status: 'success',
          duration: 3000,
        });
      } else {
        // Create new salary structure
        const { error } = await supabase
          .from('salary_structures')
          .insert([salaryData]);

        if (error) throw error;

        toast({
          title: 'Salary structure created successfully',
          status: 'success',
          duration: 3000,
        });
      }

      setSalaryForm({
        effective_from: '',
        basic_salary: '',
        hra: '',
        special_allowance: '',
        conveyance_allowance: '',
        medical_allowance: '',
        bonus_incentives: '',
        dearness_allowance: '',
        lta: '',
      });
      setEditingSalaryId(null);

      onSalaryClose();
      fetchSalaryStructures();
    } catch (error: any) {
      toast({
        title: editingSalaryId ? 'Error updating salary structure' : 'Error creating salary structure',
        description: error.message,
        status: 'error',
        duration: 5000,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGeneratePayslip = async () => {
    // Check if payslip already exists
    const existingPayslip = payslips.find(p => p.month === selectedMonth && p.year === selectedYear);

    if (existingPayslip) {
      // Edit existing payslip
      setEditingPayslipId(existingPayslip.id);
      const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();
      const expenseTotal = await fetchApprovedExpensesForMonth(selectedMonth, selectedYear);
      setPayslipForm({
        gross_salary: existingPayslip.gross_salary,
        epf: existingPayslip.epf || 0,
        tds: existingPayslip.tds || 0,
        professional_tax: existingPayslip.professional_tax || 0,
        esi: existingPayslip.esi || 0,
        lwf: existingPayslip.lwf || 0,
        loan_recovery: existingPayslip.loan_recovery || 0,
        total_deductions: existingPayslip.total_deductions,
        net_salary: existingPayslip.net_salary,
        expense_reimbursement: existingPayslip.details?.expense_reimbursement ?? expenseTotal,
        total_days_in_month: existingPayslip.total_days_in_month || daysInMonth,
        working_days: existingPayslip.working_days || 0,
        paid_days: existingPayslip.paid_days || 0,
        leaves_taken: existingPayslip.leaves_taken || 0,
        lop_days: existingPayslip.lop_days || 0,
      });
      onPayslipOpen();
      return;
    }

    // Find active salary structure for the selected month
    const activeSalary = salaryStructures.find(s => {
      const effectiveDate = new Date(s.effective_from);
      const selectedDate = new Date(selectedYear, selectedMonth - 1);
      return effectiveDate <= selectedDate && s.is_active;
    });

    if (!activeSalary) {
      toast({
        title: 'No salary structure found',
        description: 'Please create a salary structure first',
        status: 'error',
        duration: 5000,
      });
      return;
    }

    // Calculate gross salary (sum of all earnings)
    const gross =
      activeSalary.basic_salary +
      activeSalary.hra +
      activeSalary.special_allowance +
      (activeSalary.conveyance_allowance || 0) +
      (activeSalary.medical_allowance || 0) +
      (activeSalary.bonus_incentives || 0) +
      (activeSalary.dearness_allowance || 0) +
      (activeSalary.lta || 0);

    // Calculate days in month
    const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();

    // Fetch approved expenses for this month
    const expenseTotal = await fetchApprovedExpensesForMonth(selectedMonth, selectedYear);

    setEditingPayslipId(null);
    setPayslipForm({
      gross_salary: gross,
      epf: 0,
      tds: 0,
      professional_tax: 0,
      esi: 0,
      lwf: 0,
      loan_recovery: 0,
      total_deductions: 0,
      net_salary: gross + expenseTotal,
      expense_reimbursement: expenseTotal,
      total_days_in_month: daysInMonth,
      working_days: 0,
      paid_days: 0,
      leaves_taken: 0,
      lop_days: 0,
    });

    onPayslipOpen();
  };

  const fetchApprovedExpensesForMonth = async (month: number, year: number) => {
    type ExpenseRow = {
      id: string;
      title: string;
      amount: number;
      category: string;
      status: string;
      settlement_note: string | null;
    };
    try {
      // month here is 1-indexed (from payslip), but expenses use 0-indexed payslip_month
      const { data } = await supabase
        .from('expenses')
        .select('id, title, amount, category, status, settlement_note')
        .eq('employee_id', employeeId)
        .in('status', ['Approved', 'Approved_Settled'])
        .eq('payslip_month', month - 1)
        .eq('payslip_year', year);

      const all: ExpenseRow[] = data || [];
      // Only 'Approved' expenses are payable via salary. 'Approved_Settled'
      // ones were already reimbursed externally — they appear on the payslip
      // for the record but must NOT be added to the reimbursement total.
      setApprovedExpenses(all.filter((e) => e.status === 'Approved'));
      setSettledExpenses(all.filter((e) => e.status === 'Approved_Settled'));
      return all
        .filter((e) => e.status === 'Approved')
        .reduce((sum, e) => sum + e.amount, 0);
    } catch {
      setApprovedExpenses([]);
      setSettledExpenses([]);
      return 0;
    }
  };

  const handleEditPayslip = async (payslip: Payslip) => {
    setEditingPayslipId(payslip.id);
    setSelectedMonth(payslip.month);
    setSelectedYear(payslip.year);
    const daysInMonth = new Date(payslip.year, payslip.month, 0).getDate();
    const expenseTotal = await fetchApprovedExpensesForMonth(payslip.month, payslip.year);
    const savedExpense = payslip.details?.expense_reimbursement ?? expenseTotal;
    setPayslipForm({
      gross_salary: payslip.gross_salary,
      epf: payslip.epf || 0,
      tds: payslip.tds || 0,
      professional_tax: payslip.professional_tax || 0,
      esi: payslip.esi || 0,
      lwf: payslip.lwf || 0,
      loan_recovery: payslip.loan_recovery || 0,
      total_deductions: payslip.total_deductions,
      net_salary: payslip.net_salary,
      expense_reimbursement: savedExpense,
      total_days_in_month: payslip.total_days_in_month || daysInMonth,
      working_days: payslip.working_days || 0,
      paid_days: payslip.paid_days || 0,
      leaves_taken: payslip.leaves_taken || 0,
      lop_days: payslip.lop_days || 0,
    });
    onPayslipOpen();
  };

  const handleSavePayslip = async () => {
    if (!currentUser) return;

    setLoading(true);

    try {
      // Calculate total deductions
      const totalDeductions =
        payslipForm.epf +
        payslipForm.tds +
        payslipForm.professional_tax +
        payslipForm.esi +
        payslipForm.lwf +
        payslipForm.loan_recovery;

      const payslipData = {
        employee_id: employeeId,
        month: selectedMonth,
        year: selectedYear,
        gross_salary: payslipForm.gross_salary,
        epf: payslipForm.epf,
        tds: payslipForm.tds,
        professional_tax: payslipForm.professional_tax,
        esi: payslipForm.esi,
        lwf: payslipForm.lwf,
        loan_recovery: payslipForm.loan_recovery,
        total_deductions: totalDeductions,
        net_salary: payslipForm.gross_salary + payslipForm.expense_reimbursement - totalDeductions,
        total_days_in_month: payslipForm.total_days_in_month,
        working_days: payslipForm.working_days,
        paid_days: payslipForm.paid_days,
        leaves_taken: payslipForm.leaves_taken,
        lop_days: payslipForm.lop_days,
        details: {
          expense_reimbursement: payslipForm.expense_reimbursement,
          expense_items: approvedExpenses,
          settled_expense_items: settledExpenses,
        },
        status: 'Draft',
      };

      const { error } = await supabase
        .from('payslips')
        .upsert(payslipData, { onConflict: 'employee_id,month,year' });

      if (error) throw error;

      toast({
        title: 'Payslip saved successfully',
        status: 'success',
        duration: 3000,
      });

      // Notify employee (non-blocking)
      getUserInfo(employeeId).then((emp) => {
        if (!emp) return;
        const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
        sendNotification({
          type: 'payslip_generated',
          to_email: emp.email,
          to_name: emp.name,
          to_user_id: employeeId,
          data: {
            month: months[selectedMonth - 1],
            year: selectedYear,
            gross_salary: payslipForm.gross_salary,
            expense_reimbursement: payslipForm.expense_reimbursement,
            total_deductions: payslipForm.epf + payslipForm.tds + payslipForm.professional_tax + payslipForm.esi + payslipForm.lwf + payslipForm.loan_recovery,
            net_salary: payslipForm.gross_salary + payslipForm.expense_reimbursement - (payslipForm.epf + payslipForm.tds + payslipForm.professional_tax + payslipForm.esi + payslipForm.lwf + payslipForm.loan_recovery),
            status: 'Draft',
          },
        });
      });

      setEditingPayslipId(null);
      onPayslipClose();
      fetchPayslips();
    } catch (error: any) {
      toast({
        title: 'Error saving payslip',
        description: error.message,
        status: 'error',
        duration: 5000,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitPayslip = async (payslipId: string) => {
    if (!currentUser) return;

    try {
      const { error } = await supabase
        .from('payslips')
        .update({
          status: 'Submitted',
          submitted_at: new Date().toISOString(),
          submitted_by: currentUser.id,
        })
        .eq('id', payslipId);

      if (error) throw error;

      toast({
        title: 'Payslip submitted successfully',
        status: 'success',
        duration: 3000,
      });

      fetchPayslips();
    } catch (error: any) {
      toast({
        title: 'Error submitting payslip',
        description: error.message,
        status: 'error',
        duration: 5000,
      });
    }
  };

  return (
    <VStack spacing={6} align="stretch">
      {/* Salary Structures */}
      <Card bg="rgba(255, 255, 255, 0.03)">
        <CardBody>
          <HStack justify="space-between" mb={4} flexWrap="wrap" gap={2}>
            <Heading size="sm" color="white">Salary Structures</Heading>
            <Button
              leftIcon={<AddIcon />}
              size="sm"
              variant="gradient"
              onClick={onSalaryOpen}
            >
              Add Structure
            </Button>
          </HStack>

          {salaryStructures.length === 0 ? (
            <Text color="whiteAlpha.700">No salary structures configured</Text>
          ) : (
            <Box overflowX="auto">
            <Table size="sm">
              <Thead>
                <Tr>
                  <Th color="whiteAlpha.700">Effective From</Th>
                  <Th color="whiteAlpha.700">Basic</Th>
                  <Th color="whiteAlpha.700">HRA</Th>
                  <Th color="whiteAlpha.700">Special</Th>
                  <Th color="whiteAlpha.700">Total</Th>
                  <Th color="whiteAlpha.700">Status</Th>
                  <Th color="whiteAlpha.700">Actions</Th>
                </Tr>
              </Thead>
              <Tbody>
                {salaryStructures.map((salary) => (
                  <Tr key={salary.id}>
                    <Td color="white">{new Date(salary.effective_from).toLocaleDateString()}</Td>
                    <Td color="white">₹{salary.basic_salary.toFixed(2)}</Td>
                    <Td color="white">₹{salary.hra.toFixed(2)}</Td>
                    <Td color="white">₹{salary.special_allowance.toFixed(2)}</Td>
                    <Td color="white">₹{(salary.basic_salary + salary.hra + salary.special_allowance).toFixed(2)}</Td>
                    <Td>
                      <Badge colorScheme={salary.is_active ? 'green' : 'gray'}>
                        {salary.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </Td>
                    <Td>
                      <HStack spacing={1}>
                        <IconButton
                          aria-label="Edit salary structure"
                          icon={<EditIcon />}
                          size="xs"
                          variant="ghost"
                          color="blue.400"
                          onClick={() => handleEditSalary(salary)}
                        />
                        <IconButton
                          aria-label="Delete salary structure"
                          icon={<DeleteIcon />}
                          size="xs"
                          variant="ghost"
                          color="red.400"
                          onClick={() => handleDeleteSalary(salary.id)}
                        />
                      </HStack>
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
            </Box>
          )}
        </CardBody>
      </Card>

      {/* Payslips */}
      <Card bg="rgba(255, 255, 255, 0.03)">
        <CardBody>
          <HStack justify="space-between" mb={4} flexWrap="wrap" gap={3}>
            <Heading size="sm" color="white">Payslips</Heading>
            <HStack flexWrap="wrap">
              <MonthYearFilter
                month={selectedMonth}
                year={selectedYear}
                onMonthChange={(m) => { if (m !== '') setSelectedMonth(m); }}
                onYearChange={(y) => { if (y !== '') setSelectedYear(y); }}
                monthOffset={1}
              />
              <Button
                size="sm"
                variant="gradient"
                onClick={handleGeneratePayslip}
              >
                Generate Payslip
              </Button>
            </HStack>
          </HStack>

          {payslips.length === 0 ? (
            <Text color="whiteAlpha.700">No payslips generated yet</Text>
          ) : (
            <Box overflowX="auto">
            <Table size="sm">
              <Thead>
                <Tr>
                  <Th color="whiteAlpha.700">Month</Th>
                  <Th color="whiteAlpha.700">Year</Th>
                  <Th color="whiteAlpha.700">Gross</Th>
                  <Th color="whiteAlpha.700">Deductions</Th>
                  <Th color="whiteAlpha.700">Net</Th>
                  <Th color="whiteAlpha.700">Status</Th>
                  <Th color="whiteAlpha.700">Actions</Th>
                </Tr>
              </Thead>
              <Tbody>
                {payslips.map((payslip) => (
                  <Tr key={payslip.id}>
                    <Td color="white">{['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][payslip.month - 1]}</Td>
                    <Td color="white">{payslip.year}</Td>
                    <Td color="white">₹{payslip.gross_salary.toFixed(2)}</Td>
                    <Td color="white">₹{payslip.total_deductions.toFixed(2)}</Td>
                    <Td color="white">₹{payslip.net_salary.toFixed(2)}</Td>
                    <Td>
                      <Badge colorScheme={payslip.status === 'Paid' ? 'green' : payslip.status === 'Submitted' ? 'blue' : 'yellow'}>
                        {payslip.status}
                      </Badge>
                    </Td>
                    <Td>
                      <HStack spacing={1}>
                        <IconButton
                          aria-label="Edit payslip"
                          icon={<EditIcon />}
                          size="xs"
                          variant="ghost"
                          color="blue.400"
                          onClick={() => handleEditPayslip(payslip)}
                        />
                        {payslip.status === 'Draft' && (
                          <Button
                            size="xs"
                            colorScheme="blue"
                            onClick={() => handleSubmitPayslip(payslip.id)}
                          >
                            Submit
                          </Button>
                        )}
                      </HStack>
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
            </Box>
          )}
        </CardBody>
      </Card>

      {/* Salary Structure Modal */}
      <Modal isOpen={isSalaryOpen} onClose={onSalaryClose} size={{ base: 'full', md: '4xl' }}>
        <ModalOverlay />
        <ModalContent bg="#1a1a1a" borderColor="rgba(255, 255, 255, 0.1)">
          <ModalHeader color="white">{editingSalaryId ? 'Edit' : 'Add'} Salary Structure</ModalHeader>
          <ModalCloseButton color="white" />
          <ModalBody>
            <VStack spacing={4}>
              <FormControl isRequired>
                <FormLabel color="whiteAlpha.900">Effective From</FormLabel>
                <Input
                  variant="filled"
                  type="date"
                  value={salaryForm.effective_from}
                  onChange={(e) => setSalaryForm({ ...salaryForm, effective_from: e.target.value })}
                  color="white"
                />
              </FormControl>

              <Text fontSize="md" fontWeight="bold" color="whiteAlpha.900" alignSelf="flex-start">
                Earnings
              </Text>

              <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4} w="full">
                <FormControl isRequired>
                  <FormLabel color="whiteAlpha.900">Basic Salary (₹)</FormLabel>
                  <Input
                    variant="filled"
                    type="number"
                    value={salaryForm.basic_salary}
                    onChange={(e) => setSalaryForm({ ...salaryForm, basic_salary: e.target.value })}
                    color="white"
                  />
                </FormControl>

                <FormControl>
                  <FormLabel color="whiteAlpha.900">House Rent Allowance (₹)</FormLabel>
                  <Input
                    variant="filled"
                    type="number"
                    value={salaryForm.hra}
                    onChange={(e) => setSalaryForm({ ...salaryForm, hra: e.target.value })}
                    color="white"
                  />
                </FormControl>

                <FormControl>
                  <FormLabel color="whiteAlpha.900">Special Allowance (₹)</FormLabel>
                  <Input
                    variant="filled"
                    type="number"
                    value={salaryForm.special_allowance}
                    onChange={(e) => setSalaryForm({ ...salaryForm, special_allowance: e.target.value })}
                    color="white"
                  />
                </FormControl>

                <FormControl>
                  <FormLabel color="whiteAlpha.900">Conveyance Allowance (₹)</FormLabel>
                  <Input
                    variant="filled"
                    type="number"
                    value={salaryForm.conveyance_allowance}
                    onChange={(e) => setSalaryForm({ ...salaryForm, conveyance_allowance: e.target.value })}
                    color="white"
                  />
                </FormControl>

                <FormControl>
                  <FormLabel color="whiteAlpha.900">Medical Allowance (₹)</FormLabel>
                  <Input
                    variant="filled"
                    type="number"
                    value={salaryForm.medical_allowance}
                    onChange={(e) => setSalaryForm({ ...salaryForm, medical_allowance: e.target.value })}
                    color="white"
                  />
                </FormControl>

                <FormControl>
                  <FormLabel color="whiteAlpha.900">Bonus / Incentives (₹)</FormLabel>
                  <Input
                    variant="filled"
                    type="number"
                    value={salaryForm.bonus_incentives}
                    onChange={(e) => setSalaryForm({ ...salaryForm, bonus_incentives: e.target.value })}
                    color="white"
                  />
                </FormControl>

                <FormControl>
                  <FormLabel color="whiteAlpha.900">Dearness Allowance (₹)</FormLabel>
                  <Input
                    variant="filled"
                    type="number"
                    value={salaryForm.dearness_allowance}
                    onChange={(e) => setSalaryForm({ ...salaryForm, dearness_allowance: e.target.value })}
                    color="white"
                  />
                </FormControl>

                <FormControl>
                  <FormLabel color="whiteAlpha.900">Leave Travel Allowance (₹)</FormLabel>
                  <Input
                    variant="filled"
                    type="number"
                    value={salaryForm.lta}
                    onChange={(e) => setSalaryForm({ ...salaryForm, lta: e.target.value })}
                    color="white"
                  />
                </FormControl>
              </SimpleGrid>
            </VStack>
          </ModalBody>

          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onSalaryClose} color="whiteAlpha.900">
              Cancel
            </Button>
            <Button variant="gradient" onClick={handleSaveSalaryStructure} isLoading={loading}>
              {editingSalaryId ? 'Update' : 'Create'}
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Payslip Modal */}
      <Modal isOpen={isPayslipOpen} onClose={onPayslipClose} size={{ base: 'full', md: '3xl' }}>
        <ModalOverlay />
        <ModalContent bg="#1a1a1a" borderColor="rgba(255, 255, 255, 0.1)">
          <ModalHeader color="white">
            Payslip for {new Date(selectedYear, selectedMonth - 1).toLocaleString('default', { month: 'long', year: 'numeric' })}
          </ModalHeader>
          <ModalCloseButton color="white" />
          <ModalBody>
            <VStack spacing={4}>
              <FormControl>
                <FormLabel color="whiteAlpha.900">Gross Earnings (₹)</FormLabel>
                <Input
                  variant="filled"
                  type="number"
                  value={payslipForm.gross_salary}
                  onChange={(e) => setPayslipForm({
                    ...payslipForm,
                    gross_salary: parseFloat(e.target.value) || 0,
                  })}
                  color="white"
                />
              </FormControl>

              <FormControl>
                <FormLabel color="whiteAlpha.900">
                  Expense Reimbursement (₹)
                  {approvedExpenses.length > 0 && (
                    <Text as="span" fontSize="xs" color="green.300" ml={2}>
                      ({approvedExpenses.length} approved expense{approvedExpenses.length > 1 ? 's' : ''} auto-filled)
                    </Text>
                  )}
                </FormLabel>
                <Input
                  variant="filled"
                  type="number"
                  value={payslipForm.expense_reimbursement}
                  onChange={(e) => setPayslipForm({
                    ...payslipForm,
                    expense_reimbursement: parseFloat(e.target.value) || 0,
                  })}
                  color="white"
                />
                {approvedExpenses.length > 0 && (
                  <Text fontSize="xs" color="whiteAlpha.500" mt={1}>
                    {approvedExpenses.map((e) => `${e.title} (₹${e.amount.toFixed(2)})`).join(' · ')}
                  </Text>
                )}
                {settledExpenses.length > 0 && (
                  <Box mt={2} p={2} bg="rgba(128,90,213,0.1)" borderRadius="md" borderLeft="3px solid" borderLeftColor="purple.400">
                    <Text fontSize="xs" color="purple.300" fontWeight="medium">
                      Settled externally — not payable via salary:
                    </Text>
                    {settledExpenses.map((e) => (
                      <Text key={e.id} fontSize="xs" color="purple.200" mt={1}>
                        {e.title} (₹{e.amount.toFixed(2)}){e.settlement_note ? ` — ${e.settlement_note}` : ''}
                      </Text>
                    ))}
                  </Box>
                )}
              </FormControl>

              <Text fontSize="md" fontWeight="bold" color="whiteAlpha.900" alignSelf="flex-start">
                Deductions
              </Text>

              <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4} w="full">
                <FormControl>
                  <FormLabel color="whiteAlpha.900">Provident Fund (EPF) (₹)</FormLabel>
                  <Input
                    variant="filled"
                    type="number"
                    value={payslipForm.epf}
                    onChange={(e) => setPayslipForm({ ...payslipForm, epf: parseFloat(e.target.value) || 0 })}
                    color="white"
                  />
                </FormControl>

                <FormControl>
                  <FormLabel color="whiteAlpha.900">Tax Deducted at Source (TDS) (₹)</FormLabel>
                  <Input
                    variant="filled"
                    type="number"
                    value={payslipForm.tds}
                    onChange={(e) => setPayslipForm({ ...payslipForm, tds: parseFloat(e.target.value) || 0 })}
                    color="white"
                  />
                </FormControl>

                <FormControl>
                  <FormLabel color="whiteAlpha.900">Professional Tax (PT) (₹)</FormLabel>
                  <Input
                    variant="filled"
                    type="number"
                    value={payslipForm.professional_tax}
                    onChange={(e) => setPayslipForm({ ...payslipForm, professional_tax: parseFloat(e.target.value) || 0 })}
                    color="white"
                  />
                </FormControl>

                <FormControl>
                  <FormLabel color="whiteAlpha.900">Employee State Insurance (ESI) (₹)</FormLabel>
                  <Input
                    variant="filled"
                    type="number"
                    value={payslipForm.esi}
                    onChange={(e) => setPayslipForm({ ...payslipForm, esi: parseFloat(e.target.value) || 0 })}
                    color="white"
                  />
                </FormControl>

                <FormControl>
                  <FormLabel color="whiteAlpha.900">Labour Welfare Fund (LWF) (₹)</FormLabel>
                  <Input
                    variant="filled"
                    type="number"
                    value={payslipForm.lwf}
                    onChange={(e) => setPayslipForm({ ...payslipForm, lwf: parseFloat(e.target.value) || 0 })}
                    color="white"
                  />
                </FormControl>

                <FormControl>
                  <FormLabel color="whiteAlpha.900">Loan / Advance Recovery (₹)</FormLabel>
                  <Input
                    variant="filled"
                    type="number"
                    value={payslipForm.loan_recovery}
                    onChange={(e) => setPayslipForm({ ...payslipForm, loan_recovery: parseFloat(e.target.value) || 0 })}
                    color="white"
                  />
                </FormControl>
              </SimpleGrid>

              <Text fontSize="md" fontWeight="bold" color="whiteAlpha.900" alignSelf="flex-start" mt={4}>
                Attendance Details
              </Text>

              <SimpleGrid columns={{ base: 1, md: 3 }} spacing={4} w="full">
                <FormControl>
                  <FormLabel color="whiteAlpha.900">Total Days in Month</FormLabel>
                  <Input
                    variant="filled"
                    type="number"
                    value={payslipForm.total_days_in_month}
                    onChange={(e) => setPayslipForm({ ...payslipForm, total_days_in_month: parseInt(e.target.value) || 0 })}
                    color="white"
                  />
                </FormControl>

                <FormControl>
                  <FormLabel color="whiteAlpha.900">Working Days</FormLabel>
                  <Input
                    variant="filled"
                    type="number"
                    value={payslipForm.working_days}
                    onChange={(e) => setPayslipForm({ ...payslipForm, working_days: parseInt(e.target.value) || 0 })}
                    color="white"
                  />
                </FormControl>

                <FormControl>
                  <FormLabel color="whiteAlpha.900">Paid Days</FormLabel>
                  <Input
                    variant="filled"
                    type="number"
                    step="0.5"
                    value={payslipForm.paid_days}
                    onChange={(e) => setPayslipForm({ ...payslipForm, paid_days: parseFloat(e.target.value) || 0 })}
                    color="white"
                  />
                </FormControl>

                <FormControl>
                  <FormLabel color="whiteAlpha.900">Leaves Taken</FormLabel>
                  <Input
                    variant="filled"
                    type="number"
                    step="0.5"
                    value={payslipForm.leaves_taken}
                    onChange={(e) => setPayslipForm({ ...payslipForm, leaves_taken: parseFloat(e.target.value) || 0 })}
                    color="white"
                  />
                </FormControl>

                <FormControl>
                  <FormLabel color="whiteAlpha.900">Loss of Pay (LOP) Days</FormLabel>
                  <Input
                    variant="filled"
                    type="number"
                    step="0.5"
                    value={payslipForm.lop_days}
                    onChange={(e) => setPayslipForm({ ...payslipForm, lop_days: parseFloat(e.target.value) || 0 })}
                    color="white"
                  />
                </FormControl>
              </SimpleGrid>

              <FormControl>
                <FormLabel color="whiteAlpha.900">Total Deductions (₹)</FormLabel>
                <Input
                  variant="filled"
                  type="number"
                  value={(
                    payslipForm.epf +
                    payslipForm.tds +
                    payslipForm.professional_tax +
                    payslipForm.esi +
                    payslipForm.lwf +
                    payslipForm.loan_recovery
                  ).toFixed(2)}
                  isReadOnly
                  color="white"
                  bg="rgba(255, 255, 255, 0.05)"
                />
              </FormControl>

              <FormControl>
                <FormLabel color="whiteAlpha.900">Net Salary (₹)</FormLabel>
                <Input
                  variant="filled"
                  type="number"
                  value={(
                    payslipForm.gross_salary +
                    payslipForm.expense_reimbursement -
                    (payslipForm.epf +
                      payslipForm.tds +
                      payslipForm.professional_tax +
                      payslipForm.esi +
                      payslipForm.lwf +
                      payslipForm.loan_recovery)
                  ).toFixed(2)}
                  isReadOnly
                  color="white"
                  bg="rgba(255, 255, 255, 0.05)"
                />
              </FormControl>
            </VStack>
          </ModalBody>

          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onPayslipClose} color="whiteAlpha.900">
              Cancel
            </Button>
            <Button variant="gradient" onClick={handleSavePayslip} isLoading={loading}>
              Save Draft
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </VStack>
  );
};

export default PayrollTab;
