import CatalogManager from '../components/CatalogManager';
import {
  useManagementDiagnoses,
  useCreateDiagnosisMgmt,
  useUpdateDiagnosisMgmt,
  useRemoveDiagnosisMgmt,
  useDiagnosisCategoriesMgmt,
  useCreateDiagnosisCategory,
} from '../hooks';

export default function DiagnosesTab() {
  return (
    <CatalogManager
      icon="ClipboardList"
      itemKey="diagnosis"
      hooks={{
        useItems: useManagementDiagnoses,
        useCreateItem: useCreateDiagnosisMgmt,
        useUpdateItem: useUpdateDiagnosisMgmt,
        useRemoveItem: useRemoveDiagnosisMgmt,
        useCategories: useDiagnosisCategoriesMgmt,
        useCreateCategory: useCreateDiagnosisCategory,
      }}
    />
  );
}
