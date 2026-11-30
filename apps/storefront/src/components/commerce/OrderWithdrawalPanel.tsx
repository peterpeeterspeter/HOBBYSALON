"use client";

import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { withdrawOrderAction } from "@/app/actions/order-withdrawal";
import {
  WITHDRAWAL_WINDOW_DAYS,
  withdrawalDeadline,
} from "@/lib/commerce/medusa/order-withdrawal-rules";

type WithdrawalPanelProps = {
  orderSetId: string;
  orderId: string;
  /** "YYYY-MM-DD" of the order — used to work out the 14-day withdrawal window. */
  orderDate?: string | null;
  /** Set once a withdrawal / return request already exists for this order. */
  existingRequest?: { status: string; createdAt?: string | null } | null;
};

function formatDateTime(value: Date | string): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("nl-BE", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(date);
}

/**
 * Online herroepingsfunctie — the consumer-facing withdrawal declaration the
 * Algemene voorwaarden Hobbysalon (art. 7) require. Once submitted, the moment
 * of declaration is shown with date and time so the buyer keeps durable proof.
 */
export function OrderWithdrawalPanel({
  orderSetId,
  orderId,
  orderDate,
  existingRequest,
}: WithdrawalPanelProps) {
  const [expanded, setExpanded] = useState(false);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{
    requestId: string;
    declaredAt: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  const deadline = withdrawalDeadline(orderDate);
  const pastDeadline = deadline ? Date.now() > deadline.getTime() : false;

  if (confirmation) {
    return (
      <section
        aria-labelledby="withdrawal-confirmed-heading"
        className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-5 space-y-3"
      >
        <h3
          id="withdrawal-confirmed-heading"
          className="text-lg font-semibold text-[var(--foreground)]"
        >
          Je herroeping is geregistreerd
        </h3>
        <p className="text-base text-[var(--foreground)]">
          Je hebt je bestelling herroepen. Bewaar deze bevestiging als bewijs.
        </p>
        <dl className="text-base text-[var(--foreground)] space-y-1">
          <div className="flex flex-wrap gap-x-2">
            <dt className="font-medium">Tijdstip van herroeping:</dt>
            <dd>{formatDateTime(confirmation.declaredAt)}</dd>
          </div>
          <div className="flex flex-wrap gap-x-2">
            <dt className="font-medium">Referentie:</dt>
            <dd className="break-all">{confirmation.requestId}</dd>
          </div>
        </dl>
        <p className="text-sm text-[var(--muted)]">
          De verkoper ziet je herroeping in zijn verkoopdashboard en neemt
          contact op over de terugbetaling en het terugsturen van de artikelen.
        </p>
      </section>
    );
  }

  if (existingRequest) {
    return (
      <section
        aria-labelledby="withdrawal-existing-heading"
        className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-5 space-y-2"
      >
        <h3
          id="withdrawal-existing-heading"
          className="text-lg font-semibold text-[var(--foreground)]"
        >
          Herroeping of retour geregistreerd
        </h3>
        <p className="text-base text-[var(--foreground)]">
          Voor deze bestelling is al een herroeping of retour geregistreerd.
        </p>
        {existingRequest.createdAt && (
          <p className="text-sm text-[var(--muted)]">
            Geregistreerd op {formatDateTime(existingRequest.createdAt)}.
          </p>
        )}
      </section>
    );
  }

  return (
    <section
      aria-labelledby="withdrawal-heading"
      className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-5 space-y-3"
    >
      <h3
        id="withdrawal-heading"
        className="text-lg font-semibold text-[var(--foreground)]"
      >
        Bestelling herroepen
      </h3>

      {pastDeadline ? (
        <p className="text-base text-[var(--foreground)]">
          De wettelijke herroepingstermijn van {WITHDRAWAL_WINDOW_DAYS} dagen is
          verlopen. Neem contact op met de verkoper als je een probleem met je
          bestelling hebt.
        </p>
      ) : (
        <>
          <p className="text-base text-[var(--foreground)]">
            Wil je deze bestelling herroepen? Je hebt hiervoor{" "}
            {WITHDRAWAL_WINDOW_DAYS} dagen vanaf je aankoop
            {deadline ? ` (tot en met ${formatDateTime(deadline)})` : ""}. Je
            hoeft geen reden op te geven.
          </p>

          {!expanded ? (
            <Button
              type="button"
              size="lg"
              variant="secondary"
              onClick={() => setExpanded(true)}
            >
              Ik wil deze bestelling herroepen
            </Button>
          ) : (
            <form
              className="space-y-4"
              onSubmit={(event) => {
                event.preventDefault();
                setError(null);
                startTransition(async () => {
                  const result = await withdrawOrderAction({
                    orderSetId,
                    orderId,
                    customerNote: note,
                  });
                  if (result.ok) {
                    setConfirmation({
                      requestId: result.requestId,
                      declaredAt: result.declaredAt,
                    });
                  } else {
                    setError(result.error);
                  }
                });
              }}
            >
              <Textarea
                label="Reden (optioneel)"
                placeholder="Je mag dit veld leeg laten. Een korte toelichting helpt de verkoper wel."
                value={note}
                onChange={(event) => setNote(event.target.value)}
                error={error ?? undefined}
                rows={4}
              />
              <div className="flex flex-wrap gap-3">
                <Button type="submit" size="lg" disabled={isPending}>
                  {isPending ? "Bezig…" : "Herroeping bevestigen"}
                </Button>
                <Button
                  type="button"
                  size="lg"
                  variant="secondary"
                  disabled={isPending}
                  onClick={() => {
                    setExpanded(false);
                    setError(null);
                  }}
                >
                  Annuleren
                </Button>
              </div>
            </form>
          )}
        </>
      )}
    </section>
  );
}