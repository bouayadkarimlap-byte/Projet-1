# Contrat : correspondance facture du SIL → UBL 2.1

Correspondance provisoire, à ajuster par paramètres quand la DGI publiera son profil UBL
(research.md, R1). Les éléments UBL sont nommés selon la norme OASIS UBL 2.1.

## En-tête

| Donnée du SIL | Élément UBL (facture) | Élément UBL (avoir) |
|---------------|-----------------------|---------------------|
| Type de document | `Invoice`, `cbc:InvoiceTypeCode` = 380 | `CreditNote`, `cbc:CreditNoteTypeCode` = 381 |
| Numéro | `cbc:ID` (27-000001) | `cbc:ID` (AV27-000001) |
| Date d'émission | `cbc:IssueDate`, `cbc:IssueTime` | idem |
| Devise | `cbc:DocumentCurrencyCode` = MAD | idem |
| Facture d'origine | — | `cac:BillingReference/cac:InvoiceDocumentReference/cbc:ID` |
| Motif de l'avoir | — | `cbc:Note` |

## Parties

| Donnée du SIL | Élément UBL |
|---------------|-------------|
| Laboratoire : raison sociale, adresse | `cac:AccountingSupplierParty/cac:Party` |
| Laboratoire : ICE, identifiant fiscal | `cac:PartyIdentification/cbc:ID` avec l'attribut `schemeID` fixé par la DGI |
| Organisme payeur : raison sociale, ICE | `cac:AccountingCustomerParty/cac:Party` |
| Patient payant : nom et prénom | `cac:AccountingCustomerParty/cac:Party/cac:PartyName` ; **aucun numéro de CIN** |
| Facture à un organisme : patient concerné (numéro de dossier, nom et prénom) | `cbc:Note` d'en-tête ou élément prévu par le profil de la DGI (FR-026) ; **aucun numéro de CIN** |

## Lignes (une par analyse)

| Donnée du SIL | Élément UBL |
|---------------|-------------|
| Rang de la ligne | `cbc:ID` |
| Coefficient B | `cbc:InvoicedQuantity` (avoir : `cbc:CreditedQuantity`), unité « B » |
| Valeur du B du payeur | `cac:Price/cbc:PriceAmount` |
| Montant | `cbc:LineExtensionAmount` |
| Libellé de l'analyse | **Non transmis** (FR-012) ; `cac:Item/cbc:Name` reste absent, sauf si le profil de la DGI le rend obligatoire (alors le code NABM y est repris) |
| Code NABM | `cac:Item/cac:SellersItemIdentification/cbc:ID` |
| TVA | `cac:Item/cac:ClassifiedTaxCategory`, catégorie exonérée, taux 0 |

## TVA et totaux

| Donnée du SIL | Élément UBL |
|---------------|-------------|
| Exonération | `cac:TaxTotal/cac:TaxSubtotal/cac:TaxCategory` : catégorie exonérée, taux 0, `cbc:TaxExemptionReason` = « Exonération de TVA, article 91 (VI-1°) du Code général des impôts » |
| Montant de TVA | `cac:TaxTotal/cbc:TaxAmount` = 0,00 |
| Total | `cac:LegalMonetaryTotal/cbc:LineExtensionAmount` et `cbc:PayableAmount` |

## Validation

Chaque document produit doit être valide au regard des schémas OASIS UBL 2.1, puis du profil de la
DGI dès sa publication.
