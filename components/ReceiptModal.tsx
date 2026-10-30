import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAlert } from '@/contexts/AlertContext';
import { Ionicons } from '@expo/vector-icons';
import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import React from 'react';
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface ReceiptModalProps {
  visible: boolean;
  onClose: () => void;
  amount: string;
  paymentMethod: string;
  plate: string;
  dateTime: string;
  transactionId: string;
}

export default function ReceiptModal({
  visible,
  onClose,
  amount,
  paymentMethod,
  plate,
  dateTime,
  transactionId,
}: ReceiptModalProps) {
  const { alert } = useAlert();
  const insets = useSafeAreaInsets();
  const getPaymentMethodLabel = (method: string) => {
    switch (method) {
      case 'cash':
        return 'Dinheiro';
      case 'card':
        return 'Cartão de Crédito';
      case 'pix':
        return 'Pix';
      default:
        return method;
    }
  };

  // Extrair data e hora do dateTime
  const datePart = dateTime.split(' ')[0] || new Date().toLocaleDateString('pt-BR');
  const timePart = dateTime.split(' ')[2] || dateTime.split(' às ')[1] || '00:00';

  const generateHtmlTicket = () => {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          @page {
            size: 80mm auto;
            margin: 0;
          }
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          body {
            font-family: Arial, sans-serif;
            background-color: #4A90A4;
            padding: 15px;
            display: flex;
            justify-content: center;
          }
          .ticket {
            width: 280px;
            background-color: #FFFFFF;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 4px 15px rgba(0,0,0,0.3);
          }
          .header {
            background-color: #1E3A5F;
            padding: 15px;
            display: flex;
            align-items: center;
            gap: 15px;
          }
          .logo-box {
            background-color: #FFFFFF;
            width: 60px;
            height: 60px;
            border-radius: 4px;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
          }
          .logo-p {
            font-size: 32px;
            font-weight: bold;
            color: #1E3A5F;
            line-height: 1;
          }
          .logo-car {
            font-size: 16px;
            color: #1E3A5F;
          }
          .company-info {
            color: #FFFFFF;
          }
          .company-name {
            font-size: 14px;
            font-weight: bold;
          }
          .company-address {
            font-size: 11px;
            margin-top: 3px;
          }
          .title-bar {
            background-color: #1E3A5F;
            color: #FFFFFF;
            text-align: center;
            padding: 10px;
            font-size: 16px;
            font-weight: bold;
            letter-spacing: 2px;
          }
          .content {
            padding: 15px 20px;
          }
          .info-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 8px;
            font-size: 13px;
          }
          .info-label {
            color: #333;
            font-weight: 500;
          }
          .info-value {
            color: #333;
          }
          .paid-row {
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 10px;
            margin: 15px 0;
            padding: 10px;
            background-color: #F5F5F5;
            border-radius: 4px;
          }
          .paid-label {
            font-size: 16px;
            font-weight: bold;
            color: #333;
          }
          .paid-value {
            font-size: 20px;
            font-weight: bold;
            color: #1E3A5F;
          }
          .footer-message {
            background-color: #E8E8E8;
            text-align: center;
            padding: 12px;
            font-size: 11px;
            color: #333;
            letter-spacing: 1px;
            font-weight: 500;
          }
          .barcode {
            padding: 15px;
            display: flex;
            justify-content: center;
            align-items: flex-end;
            gap: 1px;
            background-color: #FFFFFF;
          }
          .bar {
            width: 2px;
            background-color: #000;
          }
          .bar-1 { height: 35px; }
          .bar-2 { height: 45px; }
          .bar-3 { height: 30px; }
          .bar-4 { height: 50px; }
          .bar-5 { height: 25px; }
          .bar-thick {
            width: 4px;
            background-color: #000;
          }
          .bar-thick-1 { height: 50px; }
          .bar-thick-2 { height: 40px; }
          .plate-highlight {
            text-align: center;
            font-size: 18px;
            font-weight: bold;
            color: #1E3A5F;
            margin-bottom: 10px;
            padding: 8px;
            background-color: #F0F7FA;
            border-radius: 4px;
          }
        </style>
      </head>
      <body>
        <div class="ticket">
          <div class="header">
            <div class="logo-box">
              <span class="logo-p">P</span>
              <span class="logo-car">🚗</span>
            </div>
            <div class="company-info">
              <div class="company-name">ParkCar</div>
              <div class="company-address">Estacionamento</div>
            </div>
          </div>
          
          <div class="title-bar">ESTACIONAMENTO PAGO</div>
          
          <div class="content">
            <div class="plate-highlight">🚗 ${plate}</div>
            
            <div class="info-row">
              <span class="info-label">DATA:</span>
              <span class="info-value">${datePart}</span>
            </div>
            
            <div class="info-row">
              <span class="info-label">ENTRADA:</span>
              <span class="info-value">${datePart} ${timePart}</span>
            </div>
            
            <div class="info-row">
              <span class="info-label">SAÍDA:</span>
              <span class="info-value">${datePart} ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
            
            <div class="info-row">
              <span class="info-label">PAGAMENTO:</span>
              <span class="info-value">${getPaymentMethodLabel(paymentMethod)}</span>
            </div>
            
            <div class="paid-row">
              <span class="paid-label">Pago :</span>
              <span class="paid-value">${amount}</span>
            </div>
          </div>
          
          <div class="footer-message">OBRIGADO E BOA VIAGEM !</div>
          
          <div class="barcode">
            <div class="bar bar-1"></div>
            <div class="bar bar-2"></div>
            <div class="bar-thick bar-thick-1"></div>
            <div class="bar bar-3"></div>
            <div class="bar bar-4"></div>
            <div class="bar-thick bar-thick-2"></div>
            <div class="bar bar-5"></div>
            <div class="bar bar-2"></div>
            <div class="bar bar-1"></div>
            <div class="bar-thick bar-thick-1"></div>
            <div class="bar bar-4"></div>
            <div class="bar bar-3"></div>
            <div class="bar bar-2"></div>
            <div class="bar-thick bar-thick-2"></div>
            <div class="bar bar-1"></div>
            <div class="bar bar-5"></div>
            <div class="bar-thick bar-thick-1"></div>
            <div class="bar bar-2"></div>
            <div class="bar bar-4"></div>
            <div class="bar bar-1"></div>
            <div class="bar-thick bar-thick-2"></div>
            <div class="bar bar-3"></div>
            <div class="bar bar-2"></div>
            <div class="bar bar-5"></div>
            <div class="bar-thick bar-thick-1"></div>
            <div class="bar bar-1"></div>
            <div class="bar bar-4"></div>
            <div class="bar bar-2"></div>
          </div>
        </div>
      </body>
      </html>
    `;
  };

  const shareReceipt = async () => {
    try {
      const htmlContent = generateHtmlTicket();

      // Gerar PDF em base64 e gravar na pasta de cache do app, que o Sharing consegue ler
      // (o arquivo gerado pelo Print pode ficar fora das pastas permitidas).
      const { base64 } = await Print.printToFileAsync({
        html: htmlContent,
        base64: true,
      });
      if (!base64) throw new Error('PDF vazio');

      const file = new File(Paths.cache, `ticket-${transactionId.replace(/[^A-Za-z0-9-]/g, '')}.pdf`);
      if (file.exists) file.delete();
      file.create();
      file.write(base64, { encoding: 'base64' });

      // Compartilhar o PDF
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(file.uri, {
          mimeType: 'application/pdf',
          dialogTitle: 'Compartilhar Ticket',
          UTI: 'com.adobe.pdf',
        });
      } else {
        alert('Erro', 'Compartilhamento não disponível neste dispositivo');
      }
    } catch (error) {
      console.error('Erro ao gerar PDF:', error);
      alert('Erro', 'Não foi possível gerar o PDF');
    }
  };

  const printReceipt = async () => {
    try {
      const htmlContent = generateHtmlTicket();

      await Print.printAsync({
        html: htmlContent,
      });
    } catch (error) {
      console.error('Erro ao imprimir:', error);
      alert('Erro', 'Não foi possível imprimir o ticket');
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={[styles.modalContainer, { paddingBottom: 20 + insets.bottom }]}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Comprovante</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#6B7280" />
            </TouchableOpacity>
          </View>

          {/* Receipt Content */}
          <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
            <View style={styles.ticket}>
              {/* Ticket Header */}
              <View style={styles.ticketHeader}>
                <View style={styles.logoBox}>
                  <Text style={styles.logoP}>P</Text>
                  <Ionicons name="car" size={20} color="#1E3A5F" />
                </View>
                <View style={styles.companyInfo}>
                  <Text style={styles.companyName}>ParkCar</Text>
                  <Text style={styles.companyAddress}>Estacionamento</Text>
                </View>
              </View>

              {/* Title Bar */}
              <View style={styles.titleBar}>
                <Text style={styles.titleBarText}>ESTACIONAMENTO PAGO</Text>
              </View>

              {/* Content */}
              <View style={styles.ticketContent}>
                {/* Plate */}
                <View style={styles.plateBox}>
                  <Ionicons name="car" size={24} color="#1E3A5F" />
                  <Text style={styles.plateNumber}>{plate}</Text>
                </View>

                {/* Info Rows */}
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>DATA:</Text>
                  <Text style={styles.infoValue}>{datePart}</Text>
                </View>

                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>ENTRADA:</Text>
                  <Text style={styles.infoValue}>{datePart} {timePart}</Text>
                </View>

                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>SAÍDA:</Text>
                  <Text style={styles.infoValue}>{datePart} {new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</Text>
                </View>

                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>PAGAMENTO:</Text>
                  <Text style={styles.infoValue}>{getPaymentMethodLabel(paymentMethod)}</Text>
                </View>

                {/* Paid Box */}
                <View style={styles.paidBox}>
                  <Text style={styles.paidLabel}>Pago :</Text>
                  <Text style={styles.paidValue}>{amount}</Text>
                </View>
              </View>

              {/* Footer Message */}
              <View style={styles.footerMessage}>
                <Text style={styles.footerMessageText}>OBRIGADO E BOA VIAGEM !</Text>
              </View>

              {/* Barcode */}
              <View style={styles.barcodeArea}>
                <View style={[styles.barcodeLine, { height: 35 }]} />
                <View style={[styles.barcodeLine, { height: 45 }]} />
                <View style={[styles.barcodeLineThick, { height: 50 }]} />
                <View style={[styles.barcodeLine, { height: 30 }]} />
                <View style={[styles.barcodeLine, { height: 50 }]} />
                <View style={[styles.barcodeLineThick, { height: 40 }]} />
                <View style={[styles.barcodeLine, { height: 25 }]} />
                <View style={[styles.barcodeLine, { height: 45 }]} />
                <View style={[styles.barcodeLine, { height: 35 }]} />
                <View style={[styles.barcodeLineThick, { height: 50 }]} />
                <View style={[styles.barcodeLine, { height: 50 }]} />
                <View style={[styles.barcodeLine, { height: 30 }]} />
                <View style={[styles.barcodeLine, { height: 45 }]} />
                <View style={[styles.barcodeLineThick, { height: 40 }]} />
                <View style={[styles.barcodeLine, { height: 35 }]} />
                <View style={[styles.barcodeLine, { height: 25 }]} />
                <View style={[styles.barcodeLineThick, { height: 50 }]} />
                <View style={[styles.barcodeLine, { height: 45 }]} />
              </View>
            </View>
          </ScrollView>

          {/* Actions */}
          <View style={styles.actions}>
            <TouchableOpacity style={styles.pdfButton} onPress={shareReceipt}>
              <Ionicons name="document-text" size={24} color="#FFFFFF" />
              <Text style={styles.shareButtonText}>Gerar PDF</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.printButton} onPress={printReceipt}>
              <Ionicons name="print" size={24} color="#FFFFFF" />
              <Text style={styles.shareButtonText}>Imprimir</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#4A90A4',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.2)',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  closeButton: {
    padding: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
  },
  ticket: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  ticketHeader: {
    backgroundColor: '#1E3A5F',
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  logoBox: {
    backgroundColor: '#FFFFFF',
    width: 60,
    height: 60,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoP: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1E3A5F',
  },
  companyInfo: {
    flex: 1,
  },
  companyName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  companyAddress: {
    fontSize: 13,
    color: '#FFFFFF',
    opacity: 0.9,
    marginTop: 2,
  },
  titleBar: {
    backgroundColor: '#1E3A5F',
    paddingVertical: 12,
    alignItems: 'center',
  },
  titleBarText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  ticketContent: {
    padding: 20,
  },
  plateBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#F0F7FA',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  plateNumber: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1E3A5F',
    letterSpacing: 2,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  infoValue: {
    fontSize: 14,
    color: '#333',
  },
  paidBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 16,
    marginTop: 16,
  },
  paidLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  paidValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E3A5F',
  },
  footerMessage: {
    backgroundColor: '#E8E8E8',
    paddingVertical: 14,
    alignItems: 'center',
  },
  footerMessageText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    letterSpacing: 1,
  },
  barcodeArea: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 2,
    backgroundColor: '#FFFFFF',
  },
  barcodeLine: {
    width: 2,
    backgroundColor: '#000000',
  },
  barcodeLineThick: {
    width: 4,
    backgroundColor: '#000000',
  },
  actions: {
    paddingHorizontal: 20,
    paddingTop: 16,
    flexDirection: 'row',
    gap: 12,
  },
  pdfButton: {
    flex: 1,
    backgroundColor: '#1E3A5F',
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1E3A5F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  printButton: {
    flex: 1,
    backgroundColor: '#10B981',
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  shareButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});
