import React from 'react';

import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer';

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
  notes: {
    marginTop: 40,
    fontSize: 9,
    color: '#64748b',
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

export default function QuotationPDF({ quotation }: { quotation: any }) {
  const formatDate = (date: Date) => new Intl.DateTimeFormat('fr-FR').format(new Date(date));
  const formatMoney = (amount: number) => new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2 }).format(amount);

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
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
            <Text style={styles.documentTitle}>DEVIS</Text>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>N° Devis:</Text>
              <Text style={styles.metaValue}>{quotation.reference}</Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Date:</Text>
              <Text style={styles.metaValue}>{formatDate(quotation.createdAt)}</Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Valable jusqu'au:</Text>
              <Text style={styles.metaValue}>{formatDate(quotation.validUntil)}</Text>
            </View>
          </View>
        </View>

        {/* Client Info */}
        <View style={styles.clientSection}>
          <Text style={styles.clientTitle}>Client :</Text>
          <Text style={{ fontWeight: 'bold', fontSize: 12, marginBottom: 3 }}>{quotation.customer.companyName}</Text>
          {quotation.customer.contactName && <Text>A l'attention de: {quotation.customer.contactName}</Text>}
          {quotation.customer.address && <Text>{quotation.customer.address}</Text>}
          {quotation.customer.city && <Text>{quotation.customer.city}, {quotation.customer.country}</Text>}
          {quotation.customer.ice && <Text>ICE: {quotation.customer.ice}</Text>}
        </View>

        {/* Items Table */}
        <View style={styles.table}>
          <View style={[styles.tableRow, styles.tableHeader]}>
            <View style={[styles.tableCol, styles.colDesig]}><Text>Désignation</Text></View>
            <View style={[styles.tableCol, styles.colQty]}><Text>Qté</Text></View>
            <View style={[styles.tableCol, styles.colUP]}><Text>Prix U. HT</Text></View>
            <View style={[styles.tableCol, styles.colRem]}><Text>Rem.</Text></View>
            <View style={[styles.tableCol, styles.colTotal]}><Text>Total HT</Text></View>
          </View>
          
          {quotation.items.map((item: any, i: number) => (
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

        {/* Totals */}
        <View style={styles.totalsArea}>
          <View style={styles.totalsBox}>
            <View style={styles.totalRow}>
              <Text>Total HT</Text>
              <Text>{formatMoney(Number(quotation.totalHT))} {quotation.currency}</Text>
            </View>
            <View style={styles.totalRow}>
              <Text>TVA ({Number(quotation.tvaRate)}%)</Text>
              <Text>{formatMoney(Number(quotation.tvaAmount))} {quotation.currency}</Text>
            </View>
            <View style={styles.totalRowBold}>
              <Text>Total TTC</Text>
              <Text>{formatMoney(Number(quotation.totalTTC))} {quotation.currency}</Text>
            </View>
          </View>
        </View>

        {/* Notes */}
        {quotation.notes && (
          <View style={styles.notes}>
            <Text style={{ fontWeight: 'bold', marginBottom: 5 }}>Notes / Conditions :</Text>
            <Text>{quotation.notes}</Text>
          </View>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <Text>TOTALPARTS SARL au capital de 100.000 DHS - RC 123456 - Patente 12345678 - IF 12345678</Text>
          <Text>RIB: 011 780 0000012345678901 23 (BMCE Bank)</Text>
        </View>
      </Page>
    </Document>
  );
}
