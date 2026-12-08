import React, { useState, useEffect } from 'react';
import {
  VStack,
  HStack,
  Box,
  Text,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Badge,
  Button,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  ModalFooter,
  useDisclosure,
  Textarea,
  FormControl,
  FormLabel,
  useToast,
  Select,
} from '@chakra-ui/react';
import { supabase } from '../../config/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { sendNotification, getUserInfo } from '../../utils/notifications';
import MonthYearFilter from '../../components/MonthYearFilter';

interface Expense {
  id: string;
  employee_id: string;
  employee_name?: string;
  title: string;
  description: string | null;
  amount: number;
  category: string;
  expense_date: string;
  receipt_url: string | null;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Approved_Settled';
  submitted_at: string;
  review_comments: string | null;
  settlement_note: string | null;
}

interface ExpenseApprovalsTabProps {
  reporteeIds: string[];
  reportees: { id: string; display_name?: string; email: string }[];
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'Approved': return 'green';
    case 'Approved_Settled': return 'purple';
    case 'Rejected': return 'red';
    default: return 'yellow';
  }
};

const getStatusLabel = (status: string) =>
  status === 'Approved_Settled' ? 'Approved (Settled)' : status;

const ExpenseApprovalsTab: React.FC<ExpenseApprovalsTabProps> = ({ reporteeIds, reportees }) => {
  const { currentUser } = useAuth();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Expense | null>(null);
  const [comments, setComments] = useState('');
  const [settlementNote, setSettlementNote] = useState('');
  const [settleError, setSettleError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [filterStatus, setFilterStatus] = useState('Pending');
  const [filterMonth, setFilterMonth] = useState<number | ''>('');
  const [filterYear, setFilterYear] = useState<number | ''>('');
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { isOpen: isSettleOpen, onOpen: onSettleOpen, onClose: onSettleClose } = useDisclosure();
  const toast = useToast();

  useEffect(() => {
    if (reporteeIds.length > 0) fetchExpenses();
    else setLoading(false);
  }, [reporteeIds]);

  const fetchExpenses = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('expenses')
        .select('*')
        .in('employee_id', reporteeIds)
        .order('submitted_at', { ascending: false });

      if (error) throw error;

      // Enrich with employee name
      const enriched = (data || []).map((exp) => {
        const emp = reportees.find((r) => r.id === exp.employee_id);
        return { ...exp, employee_name: emp?.display_name || emp?.email || 'Unknown' };
      });

      setExpenses(enriched);
    } catch (error: any) {
      console.error('Error fetching expenses:', error);
      toast({
        title: 'Error fetching expenses',
        description: error.message,
        status: 'error',
        duration: 5000,
      });
    } finally {
      setLoading(false);
    }
  };

  const openReview = (expense: Expense) => {
    setSelected(expense);
    setComments('');
    setSettlementNote('');
    setSettleError('');
    onOpen();
  };

  const openSettleModal = () => {
    setSettlementNote('');
    setSettleError('');
    onSettleOpen();
  };

  const handleSettleSubmit = async () => {
    if (!settlementNote.trim()) {
      setSettleError('A settlement note is required — explain how/where this expense was settled.');
      return;
    }
    await handleDecision('approve_settled');
    onSettleClose();
  };

  const handleDecision = async (decision: 'approve' | 'reject' | 'approve_settled') => {
    if (!selected || !currentUser) return;
    setSubmitting(true);
    try {
      const isSettled = decision === 'approve_settled';
      const updateData: any = {
        status: decision === 'reject' ? 'Rejected' : isSettled ? 'Approved_Settled' : 'Approved',
        reviewed_by: currentUser.id,
        reviewed_at: new Date().toISOString(),
        review_comments: comments || null,
        settlement_note: isSettled ? settlementNote : null,
      };

      if (decision !== 'reject') {
        // Assign the payslip to the current month when approving. Settled
        // expenses keep the tag so they still appear on that payslip — just
        // marked as not payable via salary.
        const expenseDate = new Date(selected.expense_date);
        updateData.payslip_month = expenseDate.getMonth();
        updateData.payslip_year = expenseDate.getFullYear();
      }

      const { error } = await supabase
        .from('expenses')
        .update(updateData)
        .eq('id', selected.id);

      if (error) throw error;

      toast({
        title: decision === 'reject' ? 'Expense rejected' : isSettled ? 'Expense approved and marked settled' : 'Expense approved',
        status: 'success',
        duration: 3000,
      });

      // Notify employee (non-blocking)
      if (selected) {
        getUserInfo(selected.employee_id).then((emp) => {
          if (!emp) return;
          const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
          sendNotification({
            type: 'expense_reviewed',
            to_email: emp.email,
            to_name: emp.name,
            to_user_id: selected.employee_id,
            data: {
              title: selected.title,
              amount: selected.amount,
              status: decision === 'reject' ? 'Rejected' : isSettled ? 'Approved (Settled)' : 'Approved',
              review_comments: comments || '',
              ...(decision !== 'reject' && updateData.payslip_month != null
                ? { payslip_month: months[updateData.payslip_month as number], payslip_year: updateData.payslip_year as number }
                : {}),
            },
          });
        });
      }

      onClose();
      fetchExpenses();
    } catch (error: any) {
      toast({
        title: 'Error processing expense',
        description: error.message,
        status: 'error',
        duration: 5000,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  const filtered = expenses.filter((e) => {
    if (filterStatus && e.status !== filterStatus) return false;
    const expenseDate = new Date(e.expense_date);
    if (filterYear !== '' && expenseDate.getFullYear() !== filterYear) return false;
    if (filterMonth !== '' && expenseDate.getMonth() + 1 !== filterMonth) return false;
    return true;
  });

  const availableYears = [...new Set(expenses.map((e) => new Date(e.expense_date).getFullYear()))].sort((a, b) => b - a);
  if (!availableYears.includes(new Date().getFullYear())) {
    availableYears.unshift(new Date().getFullYear());
  }

  const pendingCount = expenses.filter((e) => e.status === 'Pending').length;

  if (loading) {
    return <Text color="gray.500">Loading expenses...</Text>;
  }

  if (reporteeIds.length === 0) {
    return <Text color="gray.500">No team members reporting to you</Text>;
  }

  return (
    <VStack spacing={4} align="stretch">
      <HStack justify="space-between" flexWrap="wrap" gap={3}>
        <Text fontWeight="medium">
          {pendingCount > 0 && (
            <Badge colorScheme="yellow" mr={2}>{pendingCount} pending</Badge>
          )}
          Team Expenses
        </Text>
        <HStack spacing={3}>
          <MonthYearFilter
            month={filterMonth}
            year={filterYear}
            onMonthChange={setFilterMonth}
            onYearChange={setFilterYear}
            monthOffset={1}
            years={availableYears}
            allowAll
          />
          <Select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            maxW="150px"
            size="sm"
          >
            <option value="">All</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Approved_Settled">Approved (Settled)</option>
            <option value="Rejected">Rejected</option>
          </Select>
        </HStack>
      </HStack>

      {filtered.length === 0 ? (
        <Text color="gray.500">No matching expenses</Text>
      ) : (
        <Box overflowX="auto">
          <Table>
            <Thead>
              <Tr>
                <Th>Employee</Th>
                <Th>Title</Th>
                <Th>Category</Th>
                <Th>Date</Th>
                <Th>Amount</Th>
                <Th>Status</Th>
                <Th>Actions</Th>
              </Tr>
            </Thead>
            <Tbody>
              {filtered.map((expense) => (
                <Tr key={expense.id}>
                  <Td>{expense.employee_name}</Td>
                  <Td>{expense.title}</Td>
                  <Td>{expense.category}</Td>
                  <Td>{formatDate(expense.expense_date)}</Td>
                  <Td fontWeight="semibold">{formatCurrency(expense.amount)}</Td>
                  <Td>
                    <Badge colorScheme={getStatusColor(expense.status)}>
                      {getStatusLabel(expense.status)}
                    </Badge>
                  </Td>
                  <Td>
                    {expense.status === 'Pending' && (
                      <Button size="sm" onClick={() => openReview(expense)}>
                        Review
                      </Button>
                    )}
                  </Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        </Box>
      )}

      {/* Review Modal */}
      <Modal isOpen={isOpen} onClose={onClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Review Expense</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            {selected && (
              <VStack spacing={4} align="stretch">
                <Box>
                  <Text fontSize="xs" color="gray.500">Employee</Text>
                  <Text fontWeight="medium">{selected.employee_name}</Text>
                </Box>
                <Box>
                  <Text fontSize="xs" color="gray.500">Title</Text>
                  <Text fontWeight="medium">{selected.title}</Text>
                </Box>
                {selected.description && (
                  <Box>
                    <Text fontSize="xs" color="gray.500">Description</Text>
                    <Text>{selected.description}</Text>
                  </Box>
                )}
                <HStack spacing={6}>
                  <Box>
                    <Text fontSize="xs" color="gray.500">Amount</Text>
                    <Text fontWeight="bold" fontSize="lg">{formatCurrency(selected.amount)}</Text>
                  </Box>
                  <Box>
                    <Text fontSize="xs" color="gray.500">Category</Text>
                    <Text>{selected.category}</Text>
                  </Box>
                  <Box>
                    <Text fontSize="xs" color="gray.500">Date</Text>
                    <Text>{formatDate(selected.expense_date)}</Text>
                  </Box>
                </HStack>
                <FormControl>
                  <FormLabel fontSize="sm">Comments (optional)</FormLabel>
                  <Textarea
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    placeholder="Add any comments..."
                    rows={3}
                    resize="none"
                  />
                </FormControl>
              </VStack>
            )}
          </ModalBody>
          <ModalFooter>
            <Button colorScheme="red" mr={3} onClick={() => handleDecision('reject')} isLoading={submitting}>
              Reject
            </Button>
            <Button colorScheme="green" onClick={() => handleDecision('approve')} isLoading={submitting}>
              Approve
            </Button>
            <Button colorScheme="purple" ml={3} onClick={openSettleModal} isLoading={submitting}>
              Approve & Settle
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Approve & Settle Modal — requires a settlement note */}
      <Modal isOpen={isSettleOpen} onClose={onSettleClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Approve & Settle Externally</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            {selected && (
              <VStack spacing={4} align="stretch">
                <Box>
                  <Text fontSize="xs" color="gray.500">Expense</Text>
                  <Text fontWeight="medium">
                    {selected.title} — {formatCurrency(selected.amount)}
                  </Text>
                </Box>
                <Text fontSize="sm" color="gray.400">
                  The expense will be approved and marked as already settled outside payroll.
                  It will still appear on the salary slip, but HR-Finance will
                  <Text as="span" fontWeight="bold" color="purple.300"> not pay this amount as part of the salary</Text>.
                </Text>
                <FormControl isRequired isInvalid={!!settleError}>
                  <FormLabel fontSize="sm">Settlement note (required)</FormLabel>
                  <Textarea
                    value={settlementNote}
                    onChange={(e) => {
                      setSettlementNote(e.target.value);
                      if (settleError) setSettleError('');
                    }}
                    placeholder="How/where was this settled? e.g. 'Reimbursed via bank transfer on 12 Mar' or 'Paid on corporate card'"
                    rows={4}
                    resize="none"
                  />
                  {settleError && (
                    <Text fontSize="xs" color="red.400" mt={1}>{settleError}</Text>
                  )}
                </FormControl>
              </VStack>
            )}
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onSettleClose} color="gray.400">
              Cancel
            </Button>
            <Button colorScheme="purple" onClick={handleSettleSubmit} isLoading={submitting}>
              Approve & Settle
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </VStack>
  );
};

export default ExpenseApprovalsTab;
