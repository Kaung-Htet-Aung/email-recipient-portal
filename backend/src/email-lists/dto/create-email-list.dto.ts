import { IsString, IsNotEmpty, IsOptional, IsUUID, IsIn } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EMAIL_LIST_CODES } from '../email-list-codes';

export class CreateEmailListDto {
  @ApiProperty({ example: 'uuid-of-application' })
  @IsUUID()
  @IsNotEmpty()
  applicationId: string;

  @ApiProperty({ enum: EMAIL_LIST_CODES, example: 'REQUEST_APPROVERS' })
  @IsString()
  @IsNotEmpty()
  @IsIn(EMAIL_LIST_CODES)
  code: string;

  @ApiPropertyOptional({ example: 'Recipients who approve requests' })
  @IsString()
  @IsOptional()
  description?: string;
}