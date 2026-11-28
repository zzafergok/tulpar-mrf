import { useMutation, useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import Purchases, { type PurchasesPackage } from 'react-native-purchases';
import { useToastStore } from '@/components/ui/Toast';
import { analytics } from '@/core/analytics/analytics';
import { configureRevenueCat } from '@/core/purchases/revenuecat';
import { useEntitlement } from '@/core/purchases/use-entitlement';

export function usePaywall() {
  const { t } = useTranslation();
  const showToast = useToastStore((s) => s.show);
  const entitlement = useEntitlement();

  const offeringsQuery = useQuery({
    queryKey: ['revenuecat', 'offerings'],
    queryFn: async () => {
      configureRevenueCat();
      const offerings = await Purchases.getOfferings();
      return offerings.current?.availablePackages ?? [];
    },
  });

  const purchaseMutation = useMutation({
    mutationFn: async (pkg: PurchasesPackage) => {
      void analytics.track('purchase_started', { productId: pkg.product.identifier });
      const result = await Purchases.purchasePackage(pkg);
      void analytics.track('purchase_completed', { productId: pkg.product.identifier });
      return result;
    },
    onError: (error) => {
      showToast(error instanceof Error ? error.message : t('errorDescription'), 'error');
    },
  });

  const restoreMutation = useMutation({
    mutationFn: () => Purchases.restorePurchases(),
    onError: (error) => {
      showToast(error instanceof Error ? error.message : t('errorDescription'), 'error');
    },
  });

  return {
    entitlement,
    packages: offeringsQuery.data ?? [],
    isLoadingOfferings: offeringsQuery.isLoading,
    purchaseMutation,
    restoreMutation,
  };
}
