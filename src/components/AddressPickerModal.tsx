import { useState } from 'react';
import { DeliveryAddress, Language } from '../types';
import { COPY } from '../data/mockData';
import { KualaLumpurMap } from './KualaLumpurMap';

interface AddressPickerModalProps {
  isOpen: boolean;
  addresses: DeliveryAddress[];
  selectedAddress: DeliveryAddress;
  language: Language;
  onSelect: (addr: DeliveryAddress) => void;
  onClose: () => void;
}

export function AddressPickerModal({
  isOpen,
  addresses,
  selectedAddress,
  language,
  onSelect,
  onClose,
}: AddressPickerModalProps) {
  const [pinCoords, setPinCoords] = useState({
    x: selectedAddress.pinX,
    y: selectedAddress.pinY,
  });

  if (!isOpen) return null;

  const t = COPY[language];

  return (
    <div
      className="fixed inset-0 z-50 bg-light-on-surface/35 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="address-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-t-xl md:rounded-xl bg-light-surface-container-lowest/95 backdrop-blur-xl border-t md:border border-light-outline-variant p-4 shadow-xl flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2
            id="address-modal-title"
            className="font-headline text-headline-sm text-light-on-surface"
          >
            {t.deliveryAddress}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close address picker"
            className="min-w-[44px] min-h-[44px] w-11 h-11 rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-variant flex items-center justify-center transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="relative h-32 rounded-lg overflow-hidden border border-light-outline-variant">
          <KualaLumpurMap
            mode="picker"
            pinX={pinCoords.x}
            pinY={pinCoords.y}
            hintText={t.dragPin}
            onPinChange={(x, y) => setPinCoords({ x, y })}
          />
        </div>

        <div className="flex flex-col gap-2">
          {addresses.map((addr) => {
            const isSelected = addr.id === selectedAddress.id;
            return (
              <button
                key={addr.id}
                type="button"
                onClick={() => {
                  setPinCoords({ x: addr.pinX, y: addr.pinY });
                  onSelect({ ...addr, pinX: addr.pinX, pinY: addr.pinY });
                  onClose();
                }}
                className={`text-left p-3 min-h-[56px] rounded-lg border flex items-center justify-between transition-colors duration-state-change ${
                  isSelected
                    ? 'bg-light-secondary-container/60 border-light-primary text-light-on-surface'
                    : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface hover:border-light-primary'
                }`}
              >
                <div>
                  <p className="font-label text-label-md">{addr.label}</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {addr.fullAddress}
                  </p>
                </div>
                {isSelected && (
                  <span
                    className="material-symbols-outlined text-[20px] text-light-primary shrink-0"
                    aria-hidden="true"
                  >
                    check_circle
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
