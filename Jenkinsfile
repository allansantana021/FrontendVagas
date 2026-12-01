pipeline {
    agent any

    tools {
        nodejs 'NodeJS-22'
    }

    environment {
        APP_NAME = 'vagas-react-frontend'
        APP_PORT = '7530'
        BASE_PATH = '/vagas/'
        GIT_URL = 'https://github.com/allansantana021/FrontendVagas'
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

        stage('Compilar Projeto React') {
            steps {
                sh "npm run build -- --base=${BASE_PATH}"
            }
        }

        stage('Construir Imagem Docker') {
            steps {
                script {
                    def imageTag = "${APP_NAME}:${env.BUILD_ID}"

                    sh "docker build -t ${imageTag} ."
                }
            }
        }

        stage('Fazer Deploy') {
            steps {
                script {
                    def imageTag = "${APP_NAME}:${env.BUILD_ID}"

                    sh "docker stop ${APP_NAME} || true"
                    sh "docker rm ${APP_NAME} || true"

                    sh """
                        docker run -d \
                            --name ${APP_NAME} \
                            --restart unless-stopped \
                            -p ${APP_PORT}:80 \
                            ${imageTag}
                    """
                }
            }
        }
    }

    post {
        success {
            echo 'Deploy React realizado com sucesso!'
        }

        failure {
            echo 'Houve um erro durante o deploy.'
        }
    }
}