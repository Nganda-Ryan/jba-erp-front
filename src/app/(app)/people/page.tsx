import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { PeopleDirectoryClient } from "@/components/features/people/PeopleDirectoryClient";
import { t } from "@/i18n/t";

export default function PeoplePage() {
  return (
    <>
      <PageBreadcrumb
        pageTitle={t("people.title")}
        pageDescription={t("people.description")}
      />
      <PeopleDirectoryClient />
    </>
  );
}