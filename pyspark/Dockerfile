FROM quay.io/jupyter/pyspark-notebook:spark-3.5.3

USER root

# Descargar driver JDBC de PostgreSQL para Spark (spark.read.jdbc / df.write.jdbc)
RUN curl -fSL https://jdbc.postgresql.org/download/postgresql-42.7.4.jar \
    -o /usr/local/spark/jars/postgresql-42.7.4.jar && \
    chmod 644 /usr/local/spark/jars/postgresql-42.7.4.jar

USER ${NB_UID}

# Instalar dependencias Python para ETL, Scraping, ORM y Ciencia de Datos
RUN pip install --no-cache-dir \
    psycopg2-binary==2.9.10 \
    sqlalchemy==2.0.36 \
    beautifulsoup4==4.12.3 \
    lxml==5.3.0 \
    requests==2.32.3 \
    selenium==4.27.1 \
    redis==5.2.1 \
    python-dotenv==1.0.1