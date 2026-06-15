import { Injectable, BadRequestException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Sale } from './entities/sale.entity';
import { SaleDetail } from './entities/sale-detail.entity';
import { Product } from '../../products/entities/product.entity';

@Injectable()
export class SalesService {
  constructor(private readonly dataSource: DataSource) {}

  async create(createSaleDto: any): Promise<Sale> {
    const { productos } = createSaleDto; // Expects an array of { producto_id, cantidad }
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const sale = new Sale();
      sale.numero_comprobante = `VNT-${Date.now()}`;
      sale.estado = 'PROCESADA';
      sale.detalles = [];

      let subtotalNeto = 0;

      for (const item of productos) {
        const product = await queryRunner.manager.findOne(Product, {
          where: { id: item.producto_id },
        });

        if (!product) {
          throw new BadRequestException(`Producto con ID ${item.producto_id} no encontrado`);
        }

        if (item.cantidad > product.stock_actual) {
          throw new BadRequestException(
            `Stock insuficiente para el producto ${product.nombre}. Solicitado: ${item.cantidad}, Disponible: ${product.stock_actual}`
          );
        }

        const detail = new SaleDetail();
        detail.producto_id = product.id;
        detail.cantidad = item.cantidad;
        detail.precio_unitario = Number(product.precio_venta);
        detail.subtotal = item.cantidad * detail.precio_unitario;

        sale.detalles.push(detail);
        subtotalNeto += detail.subtotal;

        // Afectación de Stock
        product.stock_actual -= item.cantidad;
        await queryRunner.manager.save(Product, product);
      }

      sale.subtotal = subtotalNeto;
      sale.iva = subtotalNeto * 0.15; // IVA 15%
      sale.total = subtotalNeto + sale.iva;

      const savedSale = await queryRunner.manager.save(Sale, sale);

      await queryRunner.commitTransaction();
      return savedSale;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}
