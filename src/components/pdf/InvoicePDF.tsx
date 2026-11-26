import React from 'react';

import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 10,
    fontFamily: 'Helvetica',
    color: '#333',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 40,
  },
  companyInfo: {
    width: '50%',
  },
  companyName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e3a8a', // blue-900
    marginBottom: 5,
  },
  documentTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#3b82f6', // blue-500
    textAlign: 'right',
    marginBottom: 10,
  },
  metaInfo: {
    width: '40%',
    alignItems: 'flex-end',
  },
  metaRow: {
    flexDirection: 'row',
    marginBottom: 3,
  },
  metaLabel: {
    width: 80,
    fontWeight: 'bold',
  },
  metaValue: {
    width: 100,
    textAlign: 'right',
  },
  clientSection: {
    marginTop: 20,
    marginBottom: 30,
    padding: 15,
    backgroundColor: '#f8fafc',
    borderRadius: 4,
  },
  clientTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#1e3a8a',
    marginBottom: 5,
  },
  table: {
    width: 'auto',
    borderStyle: 'solid',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRightWidth: 0,
    borderBottomWidth: 0,
    marginBottom: 20,
  },
  tableRow: {
    flexDirection: 'row',
  },
  tableHeader: {
    backgroundColor: '#f1f5f9',
    fontWeight: 'bold',
  },
  tableCol: {
    borderStyle: 'solid',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderLeftWidth: 0,
    borderTopWidth: 0,
    padding: 5,
  },
  colDesig: { width: '45%' },
  colQty: { width: '10%', textAlign: 'center' },
  colUP: { width: '15%', textAlign: 'right' },
  colRem: { width: '10%', textAlign: 'center' },
  colTotal: { width: '20%', textAlign: 'right' },
  totalsArea: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 10,
  },
  totalsBox: {
    width: '40%',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  totalRowBold: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
    fontWeight: 'bold',
    fontSize: 12,
  },
  paymentBox: {
    marginTop: 40,
    padding: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 4,
    backgroundColor: '#f8fafc',
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 40,
    right: 40,
    textAlign: 'center',
    fontSize: 8,
    color: '#94a3b8',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    paddingTop: 10,
  }
});

export default function InvoicePDF({ invoice }: { invoice: any }) {
  const formatDate = (date: Date) => new Intl.DateTimeFormat('fr-FR').format(new Date(date));
  const formatMoney = (amount: number) => new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2 }).format(amount);

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View style={styles.companyInfo}>
            <Text style={styles.companyName}>TOTALPARTS SARL</Text>
            <Text>Zone Industrielle, Lot 45</Text>
            <Text>Casablanca, Maroc</Text>
            <Text>Tél: +212 522 123 456</Text>
            <Text>Email: contact@totalparts.ma</Text>
            <Text>ICE: 001234567890123</Text>
          </View>
          <View style={styles.metaInfo}>
            <Text style={styles.documentTitle}>FACTURE</Text>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>N° Facture:</Text>
              <Text style={styles.metaValue}>{invoice.reference}</Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Date:</Text>
              <Text style={styles.metaValue}>{formatDate(invoice.createdAt)}</Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Date d'échéance:</Text>
              <Text style={styles.metaValue}>{formatDate(invoice.dueDate)}</Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Réf. Commande:</Text>
              <Text style={styles.metaValue}>{invoice.order?.reference}</Text>
            </View>
          </View>
        </View>

        <View style={styles.clientSection}>
          <Text style={styles.clientTitle}>Facturé à :</Text>
          <Text style={{ fontWeight: 'bold', fontSize: 12, marginBottom: 3 }}>{invoice.customer.companyName}</Text>
          {invoice.customer.address && <Text>{invoice.customer.address}</Text>}
          {invoice.customer.city && <Text>{invoice.customer.city}, {invoice.customer.country}</Text>}
          {invoice.customer.ice && <Text>ICE: {invoice.customer.ice}</Text>}
        </View>

        <View style={styles.table}>
          <View style={[styles.tableRow, styles.tableHeader]}>
            <View style={[styles.tableCol, styles.colDesig]}><Text>Désignation</Text></View>
            <View style={[styles.tableCol, styles.colQty]}><Text>Qté</Text></View>
            <View style={[styles.tableCol, styles.colUP]}><Text>Prix U. HT</Text></View>
            <View style={[styles.tableCol, styles.colRem]}><Text>Rem.</Text></View>
            <View style={[styles.tableCol, styles.colTotal]}><Text>Total HT</Text></View>
          </View>
          
          {invoice.order?.items.map((item: any, i: number) => (
            <View style={styles.tableRow} key={i}>
              <View style={[styles.tableCol, styles.colDesig]}>
                <Text>{item.product.name}</Text>
                <Text style={{ fontSize: 8, color: '#64748b' }}>Réf: {item.product.sku}</Text>
              </View>
              <View style={[styles.tableCol, styles.colQty]}><Text>{item.quantity}</Text></View>
              <View style={[styles.tableCol, styles.colUP]}><Text>{formatMoney(Number(item.unitPrice))}</Text></View>
              <View style={[styles.tableCol, styles.colRem]}><Text>{Number(item.discount) > 0 ? `${item.discount}%` : '-'}</Text></View>
              <View style={[styles.tableCol, styles.colTotal]}><Text>{formatMoney(Number(item.totalPrice))}</Text></View>
            </View>
          ))}
        </View>

        <View style={styles.totalsArea}>
          <View style={styles.totalsBox}>
            <View style={styles.totalRow}>
              <Text>Total HT</Text>
              <Text>{formatMoney(Number(invoice.totalHT))} {invoice.currency}</Text>
            </View>
            <View style={styles.totalRow}>
              <Text>TVA ({Number(invoice.tvaRate)}%)</Text>
              <Text>{formatMoney(Number(invoice.tvaAmount))} {invoice.currency}</Text>
            </View>
            <View style={styles.totalRowBold}>
              <Text>Total TTC</Text>
              <Text>{formatMoney(Number(invoice.totalTTC))} {invoice.currency}</Text>
            </View>
          </View>
        </View>

        <View style={styles.paymentBox}>
          <Text style={{ fontWeight: 'bold', marginBottom: 5 }}>Modalités de paiement</Text>
          <Text>Paiement attendu avant le {formatDate(invoice.dueDate)}</Text>
          <Text style={{ marginTop: 5 }}>Virement bancaire à l'ordre de TOTALPARTS SARL :</Text>
          <Text>Banque: BMCE Bank, Agence Casablanca Centre</Text>
          <Text style={{ fontWeight: 'bold' }}>RIB: 011 780 0000012345678901 23</Text>
          <Text>SWIFT: BMCEMAMC</Text>
        </View>

        <View style={styles.footer}>
          <Text>TOTALPARTS SARL au capital de 100.000 DHS - RC 123456 - Patente 12345678 - IF 12345678</Text>
          <Text>En cas de retard de paiement, des pénalités pourront être appliquées conformément aux conditions générales de vente.</Text>
        </View>
      </Page>
    </Document>
  );
}
