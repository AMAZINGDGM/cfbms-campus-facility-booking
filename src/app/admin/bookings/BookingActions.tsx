'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Check, X } from 'lucide-react';
import Button from '@/components/ui/Button';
import Textarea from '@/components/ui/Textarea';
import Alert from '@/components/ui/Alert';
import Modal from '@/components/ui/Modal';
import { approveBooking, rejectBooking } from '@/lib/booking/actions';

interface BookingActionsProps {
  bookingId: string;
  compact?: boolean;
}

export default function BookingActions({ bookingId, compact = false }: BookingActionsProps) {
  const router = useRouter();
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isApprovePending, startApprove] = useTransition();
  const [isRejectPending, startReject] = useTransition();

  const trimmedReason = reason.trim();
  const isReasonValid = trimmedReason.length >= 5 && trimmedReason.length <= 500;

  function handleApprove() {
    setError(null);
    startApprove(async () => {
      const result = await approveBooking(bookingId);
      if (result?.error) {
        setError(result.error);
      } else {
        setSuccess('Booking approved successfully.');
        router.refresh();
      }
    });
  }

  function handleRejectSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!isReasonValid) {
      setError('Please enter a rejection reason of at least 5 characters.');
      return;
    }
    setError(null);
    const formData = new FormData();
    formData.set('rejection_reason', trimmedReason);
    startReject(async () => {
      const result = await rejectBooking(bookingId, formData);
      if (result?.error) {
        setError(result.error);
      } else {
        setShowRejectModal(false);
        setReason('');
        setSuccess('Booking rejected.');
        router.refresh();
      }
    });
  }

  return (
    <div>
      {error && (
        <Alert variant="error" className="mb-3">
          {error}
        </Alert>
      )}
      {success && (
        <Alert variant="success" className="mb-3">
          {success}
        </Alert>
      )}
      {!success && (
        <div className={`flex flex-wrap items-center ${compact ? 'gap-2' : 'gap-3'}`}>
          <Button
            type="button"
            onClick={handleApprove}
            isLoading={isApprovePending}
            disabled={isRejectPending}
            size={compact ? 'sm' : 'lg'}
          >
            <Check className="h-4 w-4 mr-1" />
            {isApprovePending ? 'Approving...' : 'Approve'}
          </Button>
          <Button
            type="button"
            variant="danger"
            size={compact ? 'sm' : 'lg'}
            disabled={isApprovePending}
            onClick={() => {
              setError(null);
              setShowRejectModal(true);
            }}
          >
            <X className="h-4 w-4 mr-1" />
            Reject
          </Button>
        </div>
      )}

      <Modal
        isOpen={showRejectModal}
        onClose={() => {
          setShowRejectModal(false);
          setError(null);
        }}
        title="Reject Booking Request"
      >
        <p className="text-sm text-gray-600 mb-4">
          Provide a mandatory reason for rejecting this booking request. The requester will
          see this explanation on their booking status page.
        </p>
        {error && (
          <Alert variant="error" className="mb-4">
            {error}
          </Alert>
        )}
        <form onSubmit={handleRejectSubmit} className="space-y-4">
          <Textarea
            label="Rejection Reason *"
            name="rejection_reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g., The room is scheduled for electrical maintenance during this time slot."
            required
            minLength={5}
            maxLength={500}
            rows={4}
            helperText={`${trimmedReason.length}/500 characters (minimum 5 characters required)`}
          />
          <div className="flex flex-wrap gap-3">
            <Button
              type="submit"
              variant="danger"
              isLoading={isRejectPending}
              disabled={!isReasonValid || isRejectPending}
            >
              {isRejectPending ? 'Rejecting...' : 'Confirm Rejection'}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setShowRejectModal(false);
                setError(null);
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
