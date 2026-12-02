import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule, type SwaggerDocumentOptions } from '@nestjs/swagger';
import { createSchema } from 'zod-openapi';

export function setupSwagger(app: INestApplication): void {
  const config = new DocumentBuilder()
    .setTitle('Lawawa API')
    .setDescription('Bus transport planning API')
    .setVersion('1.0')
    .addTag('drivers')
    .addTag('vehicles')
    .addTag('routes')
    .addTag('duties')
    .build();

  const options: SwaggerDocumentOptions = {
    standardSchemaConverter: (schema, { schemaType }) => {
      const converted = createSchema(schema as never, {
        io: schemaType,
        openapiVersion: '3.0.0',
      });
      return {
        schema: converted.schema,
        components: converted.components,
      };
    },
  };

  SwaggerModule.setup(
    'docs',
    app,
    () => SwaggerModule.createDocument(app, config, options),
    {
      useGlobalPrefix: true,
      customSiteTitle: 'Lawawa API',
      swaggerOptions: { persistAuthorization: true },
    },
  );
}
