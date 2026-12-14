import { Principal } from '../common/interfaces/principal';
import { actorFromPrincipal } from '../common/utils/audit-actor';
import { MastersService, MasterResource } from './masters.service';
import { CreateMasterDto } from './dto/create-master.dto';
import { UpdateMasterDto } from './dto/update-master.dto';
import { MasterDto } from './dto/master.dto';

export abstract class BaseMastersController {
  protected constructor(
    protected readonly service: MastersService,
    protected readonly resource: MasterResource,
    protected readonly createdAction: string,
    protected readonly updatedAction: string,
  ) {}

  protected async listInternal(): Promise<MasterDto[]> {
    return this.service.list(this.resource);
  }

  protected async createInternal(
    dto: CreateMasterDto,
    principal: Principal,
  ): Promise<MasterDto> {
    return this.service.create(
      this.resource,
      dto,
      actorFromPrincipal(principal),
      this.createdAction,
    );
  }

  protected async updateInternal(
    code: string,
    dto: UpdateMasterDto,
    principal: Principal,
  ): Promise<MasterDto> {
    return this.service.update(
      this.resource,
      code,
      dto,
      actorFromPrincipal(principal),
      this.updatedAction,
    );
  }
}