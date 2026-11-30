FROM mcr.microsoft.com/dotnet/sdk:10.0 AS sdk
WORKDIR /src
ENV DOTNET_CLI_TELEMETRY_OPTOUT=1 \
    DOTNET_NOLOGO=1
COPY ELearning.csproj ./
RUN dotnet restore ELearning.csproj

FROM sdk AS build
COPY . .
RUN dotnet publish ELearning.csproj -c Release -o /app/publish --no-restore /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS migrator
WORKDIR /src
ENV DOTNET_CLI_TELEMETRY_OPTOUT=1 \
    DOTNET_NOLOGO=1 \
    PATH="$PATH:/root/.dotnet/tools"
RUN dotnet tool install --global dotnet-ef --version 10.0.4
COPY ELearning.csproj ./
RUN dotnet restore ELearning.csproj
COPY . .
RUN dotnet build ELearning.csproj -c Release --no-restore
ENTRYPOINT ["sh", "-c", "dotnet ef database update --context AppIdentityDbContext --configuration Release --no-build && dotnet ef database update --context CatalogDbContext --configuration Release --no-build && dotnet ef database update --context EnrollmentDbContext --configuration Release --no-build"]

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app
ENV ASPNETCORE_URLS=http://+:8080 \
    DOTNET_CLI_TELEMETRY_OPTOUT=1 \
    DOTNET_NOLOGO=1
COPY --from=build /app/publish .
RUN mkdir -p /app/Storage/Videos
EXPOSE 8080
ENTRYPOINT ["dotnet", "ELearning.dll"]
