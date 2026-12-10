pipeline {
    agent any

    tools {
        nodejs 'NodeJS-22'
    }

    environment {
        APP_NAME = 'vagas-react-frontend'
        APP_PORT = '7530'
        GIT_URL = 'https://github.com/allansantana021/FrontendVagas'
        // Caminho (relativo) do gateway no servidor da escola. Relativo = mesmo domínio do site, sem CORS.
        VITE_API_URL = '/backendvagas/gateway'
    }

    stages {

        stage('Verificar Repositório') {
            steps {
                checkout([
                    $class: 'GitSCM',
                    branches: [[name: '*/main']],
                    userRemoteConfigs: [[url: "${GIT_URL}"]]
                ])
            }
        }

        stage('Instalar Dependências') {
            steps {
                sh 'node -v'
                sh 'npm -v'
                sh 'npm ci'
            }
        }

        stage('Compilar Projeto') {
            steps {
                // O site é publicado em http://.../vagas/, por isso o --base
                sh 'npm run build -- --base=/vagas/'
            }
        }

        stage('Construir Imagem Docker') {
            steps {
                sh "docker build -t ${APP_NAME}:${env.BUILD_ID} ."
            }
        }

        stage('Fazer Deploy') {
            steps {
                sh "docker stop ${APP_NAME} || true"
                sh "docker rm ${APP_NAME} || true"
                sh """
                    docker run -d \
                        --name ${APP_NAME} \
                        --restart unless-stopped \
                        -p ${APP_PORT}:80 \
                        ${APP_NAME}:${env.BUILD_ID}
                """
            }
        }
    }

    post {
        success {
            echo 'Deploy do front realizado com sucesso!'
        }
        failure {
            echo 'Houve um erro durante o deploy do front.'
        }
    }
}