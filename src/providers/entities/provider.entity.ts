import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('providers')
export class Provider {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  ruc_o_identificacion: string;

  @Column()
  razon_social: string;

  @Column({ nullable: true })
  telefono: string;

  @Column({ nullable: true })
  email: string;

  @Column({ nullable: true })
  direccion: string;
}
